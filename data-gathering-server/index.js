import "dotenv/config";
import express from "express";
import cors from "cors";

import { TERM_BUFFER_CONFIG } from "./config/termBuffer.config.js";
import { flushBuffer } from "./controllers/flushBuffer.controllers.js";
import dataGatheringRoute from "./routes/dataGathering.routes.js"


const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.use("/api/data-gathering", dataGatheringRoute);

app.get("/", (req, res) => {
    res.json({ message: "Server is running" });
});

setInterval(flushBuffer, TERM_BUFFER_CONFIG.flush_interval_ms);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

process.on("SIGTERM", flushBuffer);
process.on("SIGINT", flushBuffer);
process.on("uncaughtException", async (err) => {
    console.log("uncaught exceptions error : ", err);
    flushBuffer();
    process.exit(1);
})