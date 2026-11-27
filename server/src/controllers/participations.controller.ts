import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, created, fail } from "../utils/response";

/** User: join a campaign (requires entriesEnabled + approved verification) */
export async function joinCampaign(req: Request, res: Response) {
  const userId = req.user!.sub;
  const { campaignId } = req.body as { campaignId: string };

  // 1. Check authorization gate
  const config = await prisma.systemConfig.findFirst();
  if (!config?.entriesEnabled) {
    return fail(
      res,
      "Campaign entries are not yet open. This platform is in demonstration mode pending authorization.",
      403
    );
  }

  // 2. Check campaign exists and is active
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) return fail(res, "Campaign not found", 404);
  if (campaign.status !== "ACTIVE") return fail(res, "This campaign is not currently accepting entries", 400);
  if (new Date() > campaign.endDate) return fail(res, "This campaign has ended", 400);

  // 3. Check student verification
  const verification = await prisma.studentVerification.findUnique({ where: { userId } });
  if (!verification || verification.status !== "APPROVED") {
    return fail(res, "Your student identity must be verified before participating", 403);
  }

  // 4. Check max participants
  if (campaign.maxParticipants) {
    const confirmed = await prisma.participation.count({
      where: { campaignId, status: "CONFIRMED" },
    });
    if (confirmed >= campaign.maxParticipants) {
      return fail(res, "This campaign has reached its maximum number of participants", 400);
    }
  }

  // 5. Prevent duplicate — unique constraint handles this at DB level too
  const existing = await prisma.participation.findUnique({
    where: { userId_campaignId: { userId, campaignId } },
  });
  if (existing) return fail(res, "You have already joined this campaign", 409);

  const participation = await prisma.participation.create({
    data: { userId, campaignId },
    include: { campaign: { select: { title: true } } },
  });

  await prisma.notification.create({
    data: {
      userId,
      title: "Campaign Entry Registered",
      body: `Your entry for "${campaign.title}" has been registered. ${config.paymentsEnabled ? "Complete your payment to confirm." : "Entry confirmation pending."}`,
      type: "PARTICIPATION",
    },
  });

  return created(res, participation, "Entry registered");
}

/** User: get own participations */
export async function myParticipations(req: Request, res: Response) {
  const userId = req.user!.sub;
  const participations = await prisma.participation.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      campaign: {
        select: {
          id: true, title: true, slug: true, status: true,
          prizes: { select: { name: true, model: true }, take: 1 },
        },
      },
    },
  });
  return ok(res, participations);
}
