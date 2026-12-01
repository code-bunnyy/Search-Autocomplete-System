import { formatString } from "../utils/formatString.js";

const MIN_LENGTH = 1;
const MAX_LENGTH = 50;

const cleanTerm = (term) => {
    const formatted = formatString(term);
    if (formatted.length < MIN_LENGTH || formatted.length > MAX_LENGTH) return null;
    return formatted;
};

export const formatData = (req, res, next) => {
    const { suggested_terms, selected_term } = req.body;

    const cleanedSelected = cleanTerm(selected_term);

    if (cleanedSelected === null) {
        return res.status(400).json({ message: "'selected_term' is invalid after formatting." });
    }

    const cleanedSuggestions = suggested_terms
        .map(cleanTerm)
        .filter((term) => term !== null);

    req.body = {
        suggested_terms: cleanedSuggestions,
        selected_term: cleanedSelected,
    };

    next();
};