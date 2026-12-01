import { TERM_BUFFER_CONFIG } from "../config/termBuffer.config.js";
import { randomUUID } from "node:crypto";
import zlib from "node:zlib";
import { Readable } from "node:stream";
import { Redis } from "@upstash/redis";
import { BlobServiceClient } from "@azure/storage-blob";
import { DefaultAzureCredential } from "@azure/identity";

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

const blobServiceClient = new BlobServiceClient(
    `https://${process.env.AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
    new DefaultAzureCredential()
);


const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Yields one JSONL line at a time, so no giant string is built
function* jsonlLines(map) {
    for (const [term, counts] of map) {
        yield JSON.stringify({ term, ...counts }) + "\n";
    }
}

// A new gzip stream for every attempt, since a stream can be read only once
const createGzipStream = (map) =>
    Readable.from(jsonlLines(map)).pipe(zlib.createGzip());


export const flushBufferToLog = async (
    map = new Map(),
    attempt = 1,
    fileName = `logs-${Date.now()}-${randomUUID()}.jsonl.gz`
) => {
    const maxAttempts = TERM_BUFFER_CONFIG.maximum_attemps_for_flushing_log;

    try {
        const folderNumber = await redis.get("current_logs_container_number");

        if (!Number.isInteger(folderNumber)) {
            throw new Error(`Invalid container number from Redis: ${folderNumber}`);
        }

        const containerName = `logs-${folderNumber}`;
        const containerClient = blobServiceClient.getContainerClient(containerName);
        await containerClient.createIfNotExists();

        await containerClient
            .getBlockBlobClient(fileName)
            .uploadStream(createGzipStream(map), 4 * 1024 * 1024, 4, {
                blobHTTPHeaders: { blobContentType: "application/gzip" },
            });

        console.log(`Attempt ${attempt}: flushed ${map.size} terms to ${containerName}/${fileName}`);
        return true;
    } catch (error) {
        console.log(`Attempt ${attempt}/${maxAttempts} failed: ${error.message}`);

        if (attempt >= maxAttempts) {
            console.log(`Dropped ${map.size} terms after ${maxAttempts} failed attempts.`);
            return false;
        }

        await sleep(1000 * 2 ** (attempt - 1));
        return flushBufferToLog(map, attempt + 1, fileName);
    }
};