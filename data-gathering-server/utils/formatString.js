
export const formatString = (value, convertToLowerCase = false) => {
    if (typeof value !== "string") {
        return value;
    }

    value = value
        .replace(/[^\x20-\x7E]/g, "") // Remove non-ASCII characters
        .trim()                              
        .replace(/\s+/g, " ");  // Remove consecutive spaces by on single space

    if (convertToLowerCase) {
        value = value.toLowerCase();
    }

    return value;
};