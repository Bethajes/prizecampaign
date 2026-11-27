import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { fail } from "../utils/response";
import type { TokenPayload, UserRole } from "@prizecampaign/shared";

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return fail(res, "Authentication required", 401);
  }
  const token = header.slice(7);
  try {
    req.user = verifyAccessToken(token);
    next();
  } catch {
    return fail(res, "Invalid or expired token", 401);
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return fail(res, "Authentication required", 401);
    if (!roles.includes(req.user.role)) {
      return fail(res, "Insufficient permissions", 403);
    }
    next();
  };
}

export const requireAdmin = requireRole("ADMIN");
