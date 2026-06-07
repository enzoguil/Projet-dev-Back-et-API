import type { Request, Response, NextFunction } from "express";
import { logguedMid } from "./logguedMid.js";

export function graphqlAuthMid(req: Request, res: Response, next: NextFunction) {
  if (req.method === "GET") {
    next();
    return;
  }
  logguedMid(req, res, next);
}
