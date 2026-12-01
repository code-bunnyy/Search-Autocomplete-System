import { getBufferSize, swapBuffer } from "../store/TermBuffer.js"
import { flushBufferToLog } from "./flushBufferToLog.controllers.js";

export const flushBuffer = () => {
    const bufferSize = getBufferSize();
    if(bufferSize <= 0) return;

    const oldBuffer = swapBuffer();
    flushBufferToLog(oldBuffer, 1);
}