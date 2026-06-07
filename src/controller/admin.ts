import type { Request, Response } from "express";
import { User } from "../model/user.js";
import { Consumption } from "../model/consumption.js";

export async function getUsers(_req: Request, res: Response) {
  const users = await User.findAll({ attributes: ["id", "email", "role"] });
  res.status(200).json(users);
}

export async function getAllConsumptions(_req: Request, res: Response) {
  const entries = await Consumption.findAll({ order: [["filledAt", "DESC"]] });
  res.status(200).json(entries);
}
