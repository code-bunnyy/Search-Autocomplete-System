const MAX_SUGGESTIONS = 20;

export const validateDataFormat = (req, res, next) => {
    const body = req.body;

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return res.status(400).json({ message: "Body must be a JSON object." });
    }

    const { suggested_terms, selected_term } = body;

    if (!Array.isArray(suggested_terms)) {
        return res.status(400).json({ message: "'suggested_terms' must be an array." });
    }

    if (suggested_terms.length > MAX_SUGGESTIONS) {
        return res.status(400).json({
            message: `'suggested_terms' can have at most ${MAX_SUGGESTIONS} items.`,
        });
    }

    if (!suggested_terms.every((term) => typeof term === "string")) {
        return res.status(400).json({ message: "'suggested_terms' must contain only strings." });
    }

    if (typeof selected_term !== "string") {
        return res.status(400).json({ message: "'selected_term' must be a string." });
    }

    if (selected_term.trim().length === 0) {
        return res.status(400).json({ message: "'selected_term' cannot be empty." });
    }

    next();
};