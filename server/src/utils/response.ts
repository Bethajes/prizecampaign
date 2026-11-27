import type { Response } from "express";
import type { ApiResponse } from "@prizecampaign/shared";

export function ok<T>(res: Response, data: T, message?: string, status = 200) {
  const body: ApiResponse<T> = { success: true, data, ...(message ? { message } : {}) };
  return res.status(status).json(body);
}

export function created<T>(res: Response, data: T, message?: string) {
  return ok(res, data, message, 201);
}

export function fail(
  res: Response,
  error: string,
  status = 400,
  details?: Record<string, string[]>
) {
  const body: ApiResponse<never> = {
    success: false,
    error,
    ...(details ? { details } : {}),
  };
  return res.status(status).json(body);
}
