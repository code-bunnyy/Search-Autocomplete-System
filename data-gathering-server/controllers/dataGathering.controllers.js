import { recordInteraction, getBufferSize } from "../store/TermBuffer.js";
import { TERM_BUFFER_CONFIG } from "../config/termBuffer.config.js";
import { flushBuffer } from "./flushBuffer.controllers.js";

export const dataGatheringController = async (req, res) => {
    const data = req.body;

    const { suggested_terms, selected_term } = data;

    recordInteraction(suggested_terms, selected_term);

    if(getBufferSize() >= TERM_BUFFER_CONFIG.maximum_number_of_terms) {
        flushBuffer();
    }

    return res.status(202).json({ message: "data recived and processed successfully." });
}