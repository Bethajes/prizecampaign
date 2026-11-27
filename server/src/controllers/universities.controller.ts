import type { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { ok, created, fail } from "../utils/response";
import type { CreateUniversityInput, UpdateUniversityInput } from "@prizecampaign/shared";

export async function listUniversities(_req: Request, res: Response) {
  const universities = await prisma.university.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, shortName: true, city: true, region: true, logoUrl: true },
  });
  return ok(res, universities);
}

export async function listUniversitiesAdmin(_req: Request, res: Response) {
  const universities = await prisma.university.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { users: true } },
    },
  });
  return ok(res, universities);
}

export async function createUniversity(req: Request, res: Response) {
  const data = req.body as CreateUniversityInput;
  const existing = await prisma.university.findUnique({ where: { name: data.name } });
  if (existing) return fail(res, "A university with this name already exists", 409);

  const university = await prisma.university.create({ data });
  return created(res, university, "University created");
}

export async function updateUniversity(req: Request, res: Response) {
  const { id } = req.params;
  const data = req.body as UpdateUniversityInput;

  const university = await prisma.university.findUnique({ where: { id } });
  if (!university) return fail(res, "University not found", 404);

  const updated = await prisma.university.update({ where: { id }, data });
  return ok(res, updated, "University updated");
}
