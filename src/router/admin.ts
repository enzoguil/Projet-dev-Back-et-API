import express from "express";
import { getAllConsumptions, getUsers } from "../controller/admin.js";
import { logguedMid, requireRole } from "../middleware/logguedMid.js";

const router = express.Router();

router.get("/users", logguedMid, requireRole("admin"), async (req, res, next) => {
  try {
    await getUsers(req, res);
  } catch (err) {
    next(err);
  }
});

router.get("/consumptions", logguedMid, requireRole("admin"), async (req, res, next) => {
  try {
    await getAllConsumptions(req, res);
  } catch (err) {
    next(err);
  }
});

export default router;
