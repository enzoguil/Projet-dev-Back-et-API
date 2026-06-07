import type { Request, Response } from "express";
import { findNearbyStations, findStationDetails } from "../service/station.js";

export async function getNearbyStations(req: Request, res: Response) {
  const stations = await findNearbyStations(req.query);
  res.status(200).json(stations);
}

export async function getStationDetails(req: Request, res: Response) {
  const station = await findStationDetails(req.query);
  res.status(200).json(station);
}
