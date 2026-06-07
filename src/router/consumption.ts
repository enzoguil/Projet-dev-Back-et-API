import express from "express";
import { addConsumption, getConsumptionStats, getConsumptions } from "../controller/consumption.js";
import { logguedMid } from "../middleware/logguedMid.js";

const router = express.Router();

router.get("/", logguedMid, async (req, res, next) => {
  try {
    await getConsumptions(req, res);
  } catch (err) {
    next(err);
  }
});

router.post("/", logguedMid, async (req, res, next) => {
  try {
    await addConsumption(req, res);
  } catch (err) {
    next(err);
  }
});

router.get("/stats", logguedMid, async (req, res, next) => {
  try {
    await getConsumptionStats(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
