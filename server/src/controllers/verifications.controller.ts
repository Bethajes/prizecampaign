import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, created, fail } from "../utils/response";

/** User submits their verification document URL */
export async function submitVerification(req: Request, res: Response) {
  const userId = req.user!.sub;
  const { documentUrl } = req.body as { documentUrl?: string };

  const existing = await prisma.studentVerification.findUnique({ where: { userId } });
  if (!existing) return fail(res, "Verification record not found", 404);

  if (existing.status === "APPROVED") {
    return fail(res, "Your identity is already verified", 400);
  }
  if (existing.status === "UNDER_REVIEW") {
    return fail(res, "Your verification is already under review", 400);
  }

  const updated = await prisma.studentVerification.update({
    where: { userId },
    data: {
      documentUrl: documentUrl ?? existing.documentUrl,
      status: "UNDER_REVIEW",
      submittedAt: new Date(),
    },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId,
      title: "Verification Submitted",
      body: "Your student identity verification has been submitted and is under review. You will be notified of the outcome.",
      type: "VERIFICATION",
    },
  });

  return ok(res, updated, "Verification submitted successfully");
}

/** Admin: list all verifications with filtering */
export async function listVerifications(req: Request, res: Response) {
  const { status, page = "1", perPage = "20" } = req.query as Record<string, string>;
  const p  = Math.max(1, parseInt(page, 10));
  const pp = Math.min(100, parseInt(perPage, 10));

  const where = status ? { status: status as any } : {};

  const [verifications, total] = await Promise.all([
    prisma.studentVerification.findMany({
      where,
      skip: (p - 1) * pp,
      take: pp,
      orderBy: { submittedAt: "desc" },
      include: {
        user: { select: { id: true, fullName: true, email: true, phone: true } },
        university: { select: { id: true, name: true, shortName: true } },
      },
    }),
    prisma.studentVerification.count({ where }),
  ]);

  return res.json({
    success: true,
    data: verifications,
    pagination: { total, page: p, perPage: pp, totalPages: Math.ceil(total / pp) },
  });
}

/** Admin: approve or reject a verification */
export async function reviewVerification(req: Request, res: Response) {
  const { id } = req.params;
  const { status, reviewNote } = req.body as {
    status: "APPROVED" | "REJECTED";
    reviewNote?: string;
  };

  if (!["APPROVED", "REJECTED"].includes(status)) {
    return fail(res, "Status must be APPROVED or REJECTED", 400);
  }

  const verification = await prisma.studentVerification.findUnique({
    where: { id },
    include: { user: { select: { id: true, fullName: true } } },
  });
  if (!verification) return fail(res, "Verification not found", 404);

  const updated = await prisma.studentVerification.update({
    where: { id },
    data: {
      status,
      reviewNote: reviewNote ?? null,
      reviewedBy: req.user!.sub,
      reviewedAt: new Date(),
    },
  });

  // Notify the student
  await prisma.notification.create({
    data: {
      userId: verification.userId,
      title: status === "APPROVED" ? "Verification Approved ✓" : "Verification Update",
      body:
        status === "APPROVED"
          ? "Your student identity has been verified. You can now participate in eligible campaigns."
          : `Your verification was not approved. ${reviewNote ? `Note: ${reviewNote}` : "Please contact support for more information."}`,
      type: "VERIFICATION",
    },
  });

  return ok(res, updated, `Verification ${status.toLowerCase()}`);
}
