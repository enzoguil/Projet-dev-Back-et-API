import type { Request, Response, NextFunction } from "express"

export class HttpError extends Error {
    private _code: number
    constructor(code: number, message: string) {
        super(message)
        this._code = code
    }
    print() {
        return `${this._code} : ${super.message}`
    }
    get code(): number {
        return this._code
    }
    get message(): string {
        return super.message
    }
}