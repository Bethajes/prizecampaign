import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, fail } from "../utils/response";

export async function getMyNotifications(req: Request, res: Response) {
  const userId = req.user!.sub;
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return ok(res, notifications);
}

export async function markRead(req: Request, res: Response) {
  const userId = req.user!.sub;
  const { ids } = req.body as { ids?: string[] };

  if (ids?.length) {
    await prisma.notification.updateMany({
      where: { userId, id: { in: ids } },
      data: { isRead: true },
    });
  } else {
    // mark all read
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
  return ok(res, null, "Marked as read");
}
