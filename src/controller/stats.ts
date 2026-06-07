import type { Request, Response } from "express";
import { getAggregatedPriceStats } from "../service/stats.js";

export async function getPriceStats(req: Request, res: Response) {
  const stats = await getAggregatedPriceStats(req.query);
  res.status(200).json(stats);
}
