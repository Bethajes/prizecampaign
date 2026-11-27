import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, fail } from "../utils/response";

export async function listUsers(req: Request, res: Response) {
  const { page = "1", perPage = "20", universityId, search, role } = req.query as Record<string, string>;
  const p = Math.max(1, parseInt(page, 10));
  const pp = Math.min(100, Math.max(1, parseInt(perPage, 10)));

  const where = {
    ...(universityId && { universityId }),
    ...(role && { role: role as "USER" | "ADMIN" }),
    ...(search && {
      OR: [
        { fullName: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
        { studentId: { contains: search, mode: "insensitive" as const } },
      ],
    }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: (p - 1) * pp,
      take: pp,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        universityId: true,
        studentId: true,
        createdAt: true,
        university: { select: { id: true, name: true, shortName: true } },
        verification: { select: { status: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return res.json({
    success: true,
    data: users,
    pagination: { total, page: p, perPage: pp, totalPages: Math.ceil(total / pp) },
  });
}

export async function getUser(req: Request, res: Response) {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      universityId: true,
      studentId: true,
      lastLoginAt: true,
      createdAt: true,
      university: { select: { id: true, name: true, shortName: true, city: true } },
      verification: true,
      participations: {
        include: { campaign: { select: { id: true, title: true, slug: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!user) return fail(res, "User not found", 404);
  return ok(res, user);
}

export async function suspendUser(req: Request, res: Response) {
  const { id } = req.params;
  if (id === req.user?.sub) return fail(res, "You cannot suspend your own account", 400);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return fail(res, "User not found", 404);

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: false },
    select: { id: true, fullName: true, isActive: true },
  });
  return ok(res, updated, "Account suspended");
}

export async function activateUser(req: Request, res: Response) {
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return fail(res, "User not found", 404);

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: true },
    select: { id: true, fullName: true, isActive: true },
  });
  return ok(res, updated, "Account activated");
}

export async function reviewVerification(req: Request, res: Response) {
  const { id } = req.params; // verification id
  const { status, reviewNote } = req.body as { status: "APPROVED" | "REJECTED"; reviewNote?: string };

  if (!["APPROVED", "REJECTED"].includes(status)) {
    return fail(res, "Status must be APPROVED or REJECTED", 400);
  }

  const verification = await prisma.studentVerification.findUnique({ where: { id } });
  if (!verification) return fail(res, "Verification not found", 404);

  const updated = await prisma.studentVerification.update({
    where: { id },
    data: {
      status,
      reviewNote,
      reviewedBy: req.user?.sub,
      reviewedAt: new Date(),
    },
  });
  return ok(res, updated, `Verification ${status.toLowerCase()}`);
}

export async function adminStats(_req: Request, res: Response) {
  const [
    totalUsers,
    verifiedStudents,
    activeCampaigns,
    totalParticipations,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.studentVerification.count({ where: { status: "APPROVED" } }),
    prisma.campaign.count({ where: { status: "ACTIVE" } }),
    prisma.participation.count({ where: { status: "CONFIRMED" } }),
  ]);

  return ok(res, { totalUsers, verifiedStudents, activeCampaigns, totalParticipations });
}
