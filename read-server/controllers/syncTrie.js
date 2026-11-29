import { rebuildTrie } from "./rebuildTrie.js";
import { Redis } from "@upstash/redis";

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
})


let loadedVersion = null;
let syncInProgress = false;

const logWithTimestamp = (message) => {
    const timestamp = new Date().toLocaleString();

    console.log(`\x1b[33m[${timestamp}]\x1b[0m ${message}`);
};


export const syncTrieIfChanged = async () => {
    if (syncInProgress) return;

    syncInProgress = true;
    logWithTimestamp("Checking Redis for terms file version.");

    try {
        const version = await redis.get("terms_file_version");

        if (!version) {
            throw new Error("terms_file_version not found in Redis");
        }

        if (version === loadedVersion) {
            logWithTimestamp("Terms file version unchanged, continuing with existing data.");
            return; 
        }

        await rebuildTrie(version);
        loadedVersion = version;

        logWithTimestamp(`Trie updated to terms-v${version}.jsonl.gz`);
    } catch (error) {
        console.error(`[${new Date().toLocaleString()}] Trie sync failed:`, error);
        throw error;
    } finally {
        syncInProgress = false;
    }
};
