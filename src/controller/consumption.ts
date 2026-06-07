import type { Request, Response } from "express";
import { createConsumption, getUserConsumptionStats, listUserConsumptions } from "../service/consumption.js";

export async function addConsumption(req: Request, res: Response) {
  const entry = await createConsumption(req.body, req.user?.id);
  res.status(201).json(entry);
}

export async function getConsumptions(req: Request, res: Response) {
  const entries = await listUserConsumptions(req.user?.id);
  res.status(200).json(entries);
}

export async function getConsumptionStats(req: Request, res: Response) {
  const stats = await getUserConsumptionStats(req.query, req.user?.id);
  res.status(200).json(stats);
}
