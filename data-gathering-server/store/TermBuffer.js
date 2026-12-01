let buffer = new Map();

const getOrCreate = (term) => {
    let entry = buffer.get(term);
    if (!entry) {
        entry = { C: 0, C_s: 0, N_s: 0 };
        buffer.set(term, entry);
    }
    return entry;
};

export const recordSuggested = (term) => {
    getOrCreate(term).N_s += 1;
};

export const recordSelected = (term, fromSuggestions) => {
    const entry = getOrCreate(term);
    entry.C += 1;
    if (fromSuggestions) entry.C_s += 1;
};

export const recordInteraction = (suggested_terms, selected_term) => {
    for (const term of new Set(suggested_terms)) {
        recordSuggested(term);
    }
    recordSelected(selected_term, suggested_terms.includes(selected_term));
};

export const getBufferSize = () => buffer.size;

// Swap in a fresh map and return the old one for flushing
export const swapBuffer = () => {
    const old = buffer;
    buffer = new Map();
    return old;
};