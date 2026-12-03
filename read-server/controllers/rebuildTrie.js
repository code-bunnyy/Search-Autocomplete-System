import { BlobServiceClient } from "@azure/storage-blob";
import { DefaultAzureCredential } from "@azure/identity";

import zlib from "node:zlib";
import readline from "node:readline";

import "dotenv/config.js";

import { Trie } from "../data-structures/Trie.js";

import { validTerm } from "../utils/validTerm.js";
import { formatString } from "../utils/formatString.js";

import { PRIORITY_WEIGHTS } from "../config/priorityModel.config.js";

import { updateTermTrie } from "../store/TermTrie.js";
import { updateTermStoreArray } from "../store/TermStoreArray.js";
import { queryCache } from "../store/QueryLFUCache.js";
import { LOOKUP_TABLE_CONFIG } from "../config/lookupTable.config.js";
import { setLookupTable } from "../store/LookupTable.js";


const blobServiceClient = new BlobServiceClient(
    `https://${process.env.AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
    new DefaultAzureCredential()
);


export const rebuildTrie = async (version) => {
    try {
        const blobName = `terms-v${version}.jsonl.gz`;
        const blobClient = blobServiceClient
            .getContainerClient(process.env.AZURE_CONTAINER_NAME)
            .getBlobClient(blobName);

        const { readableStreamBody } = await blobClient.download();

        const lines = readline.createInterface({
            input: readableStreamBody.pipe(zlib.createGunzip()),
            crlfDelay: Infinity,
        });

        const new_term_store_array = [],
            termsTemporaryStore = [];

        let maxRecencyValue = 0,
            maxPopularityValue = 0;

        for await (const line of lines) {
            if (!line.trim()) continue;
            const item = JSON.parse(line);

            if (!validTerm(item.term)) continue;

            item.term = formatString(item.term);
            termsTemporaryStore.push(item);

            maxRecencyValue = Math.max(maxRecencyValue, item.r)
            maxPopularityValue = Math.max(maxPopularityValue, item.p);
        }

        for (let item of termsTemporaryStore) {
            let normalizedPopularity = (maxPopularityValue === 0)
                ? item.p
                : (item.p / maxPopularityValue);
            let normalizedRecency = (maxRecencyValue === 0)
                ? item.r
                : (item.r / maxRecencyValue);

            let formattedItem = {
                term: formatString(item.term),
                priority: PRIORITY_WEIGHTS.recency * normalizedRecency +
                    PRIORITY_WEIGHTS.popularity * normalizedPopularity +
                    PRIORITY_WEIGHTS.ctr * item.ctr,
            }

            new_term_store_array.push(formattedItem);
        }
        
        const new_trie = new Trie();

        new_term_store_array.forEach((item, index) => {
            new_trie.insert(formatString(item.term, true), index);
        });

        let newLookupTable = new Int32Array(LOOKUP_TABLE_CONFIG.tableSize).fill(-1);

        new_trie.assignPrefixLookupTableIndexes()
        new_trie.preComputeSuggestions(newLookupTable, new_term_store_array);

        setLookupTable(newLookupTable);
        updateTermTrie(new_trie);
        updateTermStoreArray(new_term_store_array);
        queryCache.clear();

        console.log(`Trie rebuilt successfully with ${blobName}`);
    }

    catch (error) {
        console.error("Error rebuilding trie:", error);
        throw error;
    }
}
