import "dotenv/config";
import { Redis } from "@upstash/redis";
import { BlobServiceClient } from "@azure/storage-blob";
import { DefaultAzureCredential } from "@azure/identity";

import QueryStream from "pg-query-stream";
import { Readable } from "node:stream";

import zlib from "node:zlib";
import readline from "node:readline";

import { pipeline } from "node:stream/promises";
import { PassThrough } from "node:stream";



import pg from 'pg';

import { createTable } from "./controllers/create-table.controllers.js";
import { builderJobConfig } from "./config/builder-job.config.js";


const gzip = zlib.createGzip();
const out = new PassThrough();

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const blobServiceClient = new BlobServiceClient(
    `https://${process.env.AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
    new DefaultAzureCredential()
);

const { Client } = pg;

const pgClient = new Client({
    host: process.env.PGHOST,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE,
    port: Number(process.env.PGPORT),
    ssl: { rejectUnauthorized: false }
});

let tableName;


try {

    await pgClient.connect();
    console.log("connection successful");

    const containerNumber = await redis.get("current_logs_container_number");
    await redis.set("current_logs_container_number", Number(containerNumber) + 1);

    const containerName = `logs-${containerNumber}`;
    console.log("containerName : ", containerName);
    const containerClient = blobServiceClient.getContainerClient(containerName);

    if (!(await containerClient.exists())) {
        throw new Error(`Container ${containerName} does not exist.`);
    }


    tableName = `temporary_term_table_${containerNumber}`;
    await createTable(pgClient, tableName);
    console.log(`Table ${tableName} created successfully.`);


    for await (const blob of containerClient.listBlobsFlat()) {

        if (!blob.name.endsWith(".jsonl.gz")) {
            console.log("Skipping", blob.name);
            continue;
        }

        console.log("Processing", blob.name);

        const blobClient = containerClient.getBlobClient(blob.name);
        const { readableStreamBody } = await blobClient.download();

        const lines = readline.createInterface({
            input: readableStreamBody.pipe(zlib.createGunzip()),
            crlfDelay: Infinity,
        });

        for await (const line of lines) {
            if (!line.trim()) continue;

            try {
                const d = JSON.parse(line);

                await pgClient.query(`
                    INSERT INTO ${tableName} AS t (term, c, c_s, n_s)
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (term) DO UPDATE SET
                    c   = t.c   + EXCLUDED.c,
                    c_s = t.c_s + EXCLUDED.c_s,
                    n_s = t.n_s + EXCLUDED.n_s`,
                    [d.term, d.C, d.C_s, d.N_s]
                );
            } catch {
                console.log("Skipping invalid line in", blob.name);
            }
        }

    }

    // const builtTable = await pgClient.query(`SELECT * FROM ${tableName};`);
    // console.log(`Data from ${tableName} : `);
    // console.table(builtTable.rows);


    const x = (7 * 24) / builderJobConfig.updateInterval; // 7 days / updateInterval
    const F = Math.pow(100, 1 / x); // you didn't give a value for f, set it here
    console.log("F : ", F);

    try {
        await pgClient.query("BEGIN");

        // 0) add missing terms with 0 in every column
        await pgClient.query(`
            INSERT INTO terms (term)
            SELECT term FROM ${tableName}
            ON CONFLICT (term) DO NOTHING
        `);

        await pgClient.query("UPDATE terms SET r = r / $1", [F]);

        // 1-4) update using old values, so ctr uses the old c_st
        await pgClient.query(`
            UPDATE terms t
            SET
                p    = SQRT(t.p * t.p + s.c),
                r    = t.r + s.c,
                ctr  = CASE
                        WHEN (t.c_st + s.n_s * t.ctr) = 0 THEN 0
                        ELSE ((t.c_st + s.c_s) * t.ctr) / (t.c_st + s.n_s * t.ctr)
                    END,
                c_st = t.c_st + s.c_s
            FROM ${tableName} s
            WHERE t.term = s.term
        `, []);

        await pgClient.query("COMMIT");
        console.log("Merge done");
    } catch (err) {
        await pgClient.query("ROLLBACK");
        throw err; // stop here so the logs are NOT deleted
    }

    await pgClient.query(`DROP TABLE IF EXISTS ${tableName};`);
    console.log("table dropped");

    const currentVersion = Number(await redis.get("terms_file_version"));
    const newVersion = currentVersion + 1;

    const blobName = `terms-v${newVersion}.jsonl.gz`;

    const termsContainer = blobServiceClient.getContainerClient("terms");
    const blockBlobClient = termsContainer.getBlockBlobClient(blobName);

    const rowStream = pgClient.query(new QueryStream("SELECT * FROM terms"));

    const source = Readable.from(
        (async function* () {
            for await (const row of rowStream) {
                yield JSON.stringify(row) + "\n";
            }
        })()
    );

    await Promise.all([
        pipeline(source, gzip, out),
        blockBlobClient.uploadStream(out),
    ]);


    await redis.set("terms_file_version", newVersion);
    console.log(`Uploaded ${blobName}`);

    await containerClient.delete();
    console.log("Logs container deleted");
}

catch (error) {
    console.log("Faild while working with PostgreSQL : ", error);
    process.exitCode = 1;
}

finally {
    if (tableName) await pgClient.query(`DROP TABLE IF EXISTS ${tableName};`).catch(() => {});
    await pgClient.end().catch(() => { });
}