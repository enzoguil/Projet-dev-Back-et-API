import express from "express";
import { getPriceStats } from "../controller/stats.js";
import { logguedMid } from "../middleware/logguedMid.js";

const router = express.Router();

router.get("/prices", logguedMid, async (req, res, next) => {
  try {
    await getPriceStats(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
