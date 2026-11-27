import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma";

export function auditLog(action: string, targetType?: string) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    // Fire-and-forget after the handler runs; we attach to res.on('finish')
    const originalSend = _res.json.bind(_res);
    _res.json = (body) => {
      const result = originalSend(body);
      if (req.user && _res.statusCode < 400) {
        const targetId =
          req.params.id ??
          (body?.data?.id as string | undefined);
        prisma.adminActivity
          .create({
            data: {
              adminId: req.user.sub,
              action,
              targetType,
              targetId,
              details: { body: req.body },
              ipAddress: req.ip,
            },
          })
          .catch(console.error);
      }
      return result;
    };
    next();
  };
}
