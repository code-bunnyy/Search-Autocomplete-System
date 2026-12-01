import { Router } from "express";
import { dataGatheringController } from "../controllers/dataGathering.controllers.js";
import { validateDataFormat } from "../controllers/validateDataFormat.controllers.js";
import { formatData } from "../controllers/formatData.controllers.js";

const router = Router();

router.post("/", validateDataFormat, formatData, dataGatheringController);

export default router;