import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../shared/utils/HttpError.js";
import { ZodError } from "zod";

export function errorMid(error: Error, req: Request, res: Response, next: NextFunction) {
    console.error(error)
    if (error instanceof HttpError) {
        res.status(error.code).json({ text: error.message })
    } else if (error instanceof ZodError) {
        res.status(400).json({ text: error.issues.map(e => e.message) })
    }
    else {
        res.status(500).json({ text: error.message })
    }
}