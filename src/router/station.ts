import express from "express";
import { getNearbyStations, getStationDetails } from "../controller/station.js";
import { logguedMid } from "../middleware/logguedMid.js";

const router = express.Router();

router.get("/nearby", logguedMid, async (req, res, next) => {
  try {
    await getNearbyStations(req, res);
  } catch (err) {
    next(err);
  }
});

router.get("/details", logguedMid, async (req, res, next) => {
  try {
    await getStationDetails(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
