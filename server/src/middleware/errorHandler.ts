import type { Request, Response, NextFunction } from "express";
import { fail } from "../utils/response";
import { env } from "../config/env";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("[ERROR]", err);
  const isDev = env.NODE_ENV === "development";
  return fail(
    res,
    isDev ? err.message : "An unexpected error occurred",
    500
  );
}

export function notFound(_req: Request, res: Response) {
  return fail(res, "Resource not found", 404);
}
