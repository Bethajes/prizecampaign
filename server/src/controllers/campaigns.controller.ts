import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, created, fail } from "../utils/response";
import { CampaignStatus } from "@prizecampaign/shared";
import type { CreateCampaignInput } from "@prizecampaign/shared";

export async function listCampaigns(_req: Request, res: Response) {
  const campaigns = await prisma.campaign.findMany({
    where: { status: { in: ["ACTIVE", "ENDED"] } },
    orderBy: { createdAt: "desc" },
    include: {
      prizes: {
        select: { id: true, name: true, model: true, imageUrls: true, rank: true },
        orderBy: { rank: "asc" },
      },
      _count: { select: { participations: true } },
    },
  });
  return ok(res, campaigns);
}

export async function getCampaign(req: Request, res: Response) {
  const { slug } = req.params;
  const campaign = await prisma.campaign.findUnique({
    where: { slug },
    include: {
      prizes: { orderBy: { rank: "asc" } },
      campaignRules: true,
      _count: { select: { participations: { where: { status: "CONFIRMED" } } } },
    },
  });
  if (!campaign) return fail(res, "Campaign not found", 404);
  return ok(res, campaign);
}

export async function listCampaignsAdmin(_req: Request, res: Response) {
  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      prizes: { select: { id: true, name: true, model: true, rank: true } },
      _count: { select: { participations: true } },
    },
  });
  return ok(res, campaigns);
}

export async function createCampaign(req: Request, res: Response) {
  const data = req.body as CreateCampaignInput;

  const existing = await prisma.campaign.findUnique({ where: { slug: data.slug } });
  if (existing) return fail(res, "A campaign with this slug already exists", 409);

  const { universityIds, ...campaignData } = data;

  const campaign = await prisma.campaign.create({
    data: {
      ...campaignData,
      startDate: new Date(campaignData.startDate),
      endDate: new Date(campaignData.endDate),
      campaignUniversities: universityIds?.length
        ? {
            create: universityIds.map((id) => ({ universityId: id })),
          }
        : undefined,
    },
    include: { prizes: true },
  });
  return created(res, campaign, "Campaign created");
}

export async function updateCampaign(req: Request, res: Response) {
  const { id } = req.params;
  const campaign = await prisma.campaign.findUnique({ where: { id } });
  if (!campaign) return fail(res, "Campaign not found", 404);

  const updated = await prisma.campaign.update({
    where: { id },
    data: req.body,
    include: { prizes: true },
  });
  return ok(res, updated, "Campaign updated");
}

export async function setCampaignStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body as { status: string };

  const parsed = CampaignStatus.safeParse(status);
  if (!parsed.success) return fail(res, "Invalid campaign status", 400);

  const campaign = await prisma.campaign.findUnique({ where: { id } });
  if (!campaign) return fail(res, "Campaign not found", 404);

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: parsed.data },
  });
  return ok(res, updated, "Campaign status updated");
}

export async function getSystemConfig(_req: Request, res: Response) {
  let config = await prisma.systemConfig.findFirst();
  if (!config) {
    config = await prisma.systemConfig.create({ data: {} });
  }
  return ok(res, config);
}

export async function updateSystemConfig(req: Request, res: Response) {
  const { paymentsEnabled, entriesEnabled, drawEnabled, maintenanceMode, authorizationNote } =
    req.body as {
      paymentsEnabled?: boolean;
      entriesEnabled?: boolean;
      drawEnabled?: boolean;
      maintenanceMode?: boolean;
      authorizationNote?: string;
    };

  let config = await prisma.systemConfig.findFirst();
  if (!config) {
    config = await prisma.systemConfig.create({ data: {} });
  }

  const updated = await prisma.systemConfig.update({
    where: { id: config.id },
    data: {
      ...(paymentsEnabled !== undefined && { paymentsEnabled }),
      ...(entriesEnabled !== undefined && { entriesEnabled }),
      ...(drawEnabled !== undefined && { drawEnabled }),
      ...(maintenanceMode !== undefined && { maintenanceMode }),
      ...(authorizationNote !== undefined && { authorizationNote }),
      updatedBy: req.user?.sub,
    },
  });
  return ok(res, updated, "System configuration updated");
}
