import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "../shared/utils/HttpError.js";
import { JWT_SECRET } from "../shared/constants.js";

export function logguedMid(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth) {
    throw new HttpError(401, "authentification requise");
  }

  const token = auth.split(" ")[1];
  if (!token) {
    throw new HttpError(401, "token manquant");
  }

  const payload = jwt.verify(token, JWT_SECRET);
  if (typeof payload === "string" || !payload.sub) {
    throw new HttpError(401, "token invalide");
  }

  req.user = {
    id: Number(payload.sub),
    role: String(payload.role ?? "user"),
  };
  next();
}

export function requireRole(role: "admin" | "user") {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new HttpError(401, "authentification requise");
    }

    if (role === "admin" && req.user.role !== "admin") {
      throw new HttpError(403, "droits insuffisants");
    }
    next();
  };
}
