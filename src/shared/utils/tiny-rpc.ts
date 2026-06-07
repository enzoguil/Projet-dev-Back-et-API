import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";

export interface TinyRPCOutput {
    status?: ContentfulStatusCode;
    body: any;
}

export function outputToResponse(c: Context, output: TinyRPCOutput) {
    const { status = 200, body } = output;
    return c.json(body, status);
}
