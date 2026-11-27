import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok } from "../utils/response";

export async function listAuditLog(req: Request, res: Response) {
  const { page = "1", perPage = "50", action, adminId } = req.query as Record<string, string>;
  const p  = Math.max(1, parseInt(page, 10));
  const pp = Math.min(200, parseInt(perPage, 10));

  const where = {
    ...(action && { action: { contains: action, mode: "insensitive" as const } }),
    ...(adminId && { adminId }),
  };

  const [logs, total] = await Promise.all([
    prisma.adminActivity.findMany({
      where,
      skip: (p - 1) * pp,
      take: pp,
      orderBy: { createdAt: "desc" },
      include: {
        admin: { select: { id: true, fullName: true, email: true } },
      },
    }),
    prisma.adminActivity.count({ where }),
  ]);

  return res.json({
    success: true,
    data: logs,
    pagination: { total, page: p, perPage: pp, totalPages: Math.ceil(total / pp) },
  });
}
