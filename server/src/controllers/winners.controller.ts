import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, created, fail } from "../utils/response";

/** Public: list published winner announcements */
export async function listWinners(_req: Request, res: Response) {
  const announcements = await prisma.winnerAnnouncement.findMany({
    where: { announcedAt: { not: null } },
    orderBy: { announcedAt: "desc" },
    include: {
      campaign: { select: { id: true, title: true, slug: true } },
      prize: { select: { id: true, name: true, model: true, imageUrls: true } },
    },
  });

  // Only expose winner identity if they consented
  const safe = announcements.map((a: typeof announcements[number]) => ({
    ...a,
    winnerUserId: a.consentPublic ? a.winnerUserId : null,
    _winnerName: null as string | null,
  }));

  return ok(res, safe);
}

/** Admin: create or update a winner announcement */
export async function upsertWinnerAnnouncement(req: Request, res: Response) {
  const { campaignId, prizeId, winnerUserId, officialDrawDate, verificationNote, consentPublic } =
    req.body as {
      campaignId: string;
      prizeId: string;
      winnerUserId?: string;
      officialDrawDate?: string;
      verificationNote?: string;
      consentPublic?: boolean;
    };

  // Verify drawEnabled
  const config = await prisma.systemConfig.findFirst();
  if (!config?.drawEnabled) {
    return fail(
      res,
      "Draw system is not enabled. Enable it in System Configuration with documented authorization first.",
      403
    );
  }

  if (winnerUserId) {
    const user = await prisma.user.findUnique({ where: { id: winnerUserId } });
    if (!user) return fail(res, "Winner user not found", 404);
  }

  const existing = await prisma.winnerAnnouncement.findUnique({ where: { campaignId } });

  let announcement;
  if (existing) {
    announcement = await prisma.winnerAnnouncement.update({
      where: { campaignId },
      data: {
        prizeId,
        winnerUserId: winnerUserId ?? existing.winnerUserId,
        officialDrawDate: officialDrawDate ? new Date(officialDrawDate) : existing.officialDrawDate,
        verificationNote: verificationNote ?? existing.verificationNote,
        consentPublic: consentPublic ?? existing.consentPublic,
        announcedAt: winnerUserId ? new Date() : existing.announcedAt,
      },
      include: { campaign: true, prize: true },
    });
  } else {
    announcement = await prisma.winnerAnnouncement.create({
      data: {
        campaignId,
        prizeId,
        winnerUserId,
        officialDrawDate: officialDrawDate ? new Date(officialDrawDate) : undefined,
        verificationNote,
        consentPublic: consentPublic ?? false,
        announcedAt: winnerUserId ? new Date() : undefined,
      },
      include: { campaign: true, prize: true },
    });
  }

  // Notify winner if set and consented
  if (winnerUserId) {
    await prisma.notification.create({
      data: {
        userId: winnerUserId,
        title: "🏆 Congratulations — You Won!",
        body: "You have been selected as the winner. The campaign team will contact you with prize delivery details.",
        type: "WINNER",
      },
    });
  }

  return ok(res, announcement, "Winner announcement saved");
}

/** Admin: get winner detail for a campaign */
export async function getWinnerAdmin(req: Request, res: Response) {
  const { campaignId } = req.params;
  const announcement = await prisma.winnerAnnouncement.findUnique({
    where: { campaignId },
    include: {
      campaign: true,
      prize: true,
    },
  });
  if (!announcement) return fail(res, "No announcement found for this campaign", 404);

  // Enrich with winner name for admin view
  let winnerName: string | null = null;
  if (announcement.winnerUserId) {
    const winner = await prisma.user.findUnique({
      where: { id: announcement.winnerUserId },
      select: { fullName: true, email: true, university: { select: { name: true } } },
    });
    winnerName = winner?.fullName ?? null;
  }

  return ok(res, { ...announcement, winnerName });
}
