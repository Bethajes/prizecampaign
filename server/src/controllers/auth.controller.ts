import type { Request, Response } from "express";
import argon2 from "argon2";
import { prisma } from "../config/prisma";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { ok, created, fail } from "../utils/response";
import { env } from "../config/env";
import type { RegisterInput, LoginInput } from "@prizecampaign/shared";

const REFRESH_COOKIE = "refresh_token";
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge: REFRESH_MAX_AGE,
    path: "/",
  };
}

export async function register(req: Request, res: Response) {
  const data = req.body as RegisterInput;

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { phone: data.phone }] },
  });
  if (existing) {
    if (existing.email === data.email)
      return fail(res, "An account with this email already exists", 409);
    return fail(res, "An account with this phone number already exists", 409);
  }

  const university = await prisma.university.findFirst({
    where: { id: data.universityId, isActive: true },
  });
  if (!university) return fail(res, "Selected university is not available", 400);

  const dupStudent = await prisma.user.findFirst({
    where: { universityId: data.universityId, studentId: data.studentId },
  });
  if (dupStudent)
    return fail(res, "A student with this ID is already registered at this university", 409);

  const passwordHash = await argon2.hash(data.password);

  const user = await prisma.user.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      passwordHash,
      universityId: data.universityId,
      studentId: data.studentId,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      universityId: true,
      studentId: true,
      createdAt: true,
    },
  });

  // Create a pending verification record
  await prisma.studentVerification.create({
    data: {
      userId: user.id,
      universityId: data.universityId,
      studentId: data.studentId,
    },
  });

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE);
  await prisma.refreshToken.create({
    data: { userId: user.id, token: refreshToken, expiresAt },
  });

  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions());
  return created(res, { user, accessToken }, "Account created successfully");
}

export async function login(req: Request, res: Response) {
  const data = req.body as LoginInput;

  const user = await prisma.user.findUnique({
    where: { email: data.email },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      passwordHash: true,
      universityId: true,
      studentId: true,
    },
  });

  if (!user) return fail(res, "Invalid email or password", 401);
  if (!user.isActive) return fail(res, "This account has been suspended", 403);

  const valid = await argon2.verify(user.passwordHash, data.password);
  if (!valid) return fail(res, "Invalid email or password", 401);

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE);
  await prisma.refreshToken.create({
    data: { userId: user.id, token: refreshToken, expiresAt },
  });

  const { passwordHash: _, ...safeUser } = user;
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions());
  return ok(res, { user: safeUser, accessToken }, "Login successful");
}

export async function refresh(req: Request, res: Response) {
  const token: string | undefined = req.cookies?.[REFRESH_COOKIE];
  if (!token) return fail(res, "Refresh token not found", 401);

  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return fail(res, "Invalid or expired refresh token", 401);
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { token },
    include: { user: { select: { id: true, role: true, isActive: true } } },
  });

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    res.clearCookie(REFRESH_COOKIE);
    return fail(res, "Refresh token is no longer valid", 401);
  }

  if (!stored.user.isActive) {
    return fail(res, "Account is suspended", 403);
  }

  // Rotate refresh token
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const newRefreshToken = signRefreshToken({ sub: payload.sub });
  const expiresAt = new Date(Date.now() + REFRESH_MAX_AGE);
  await prisma.refreshToken.create({
    data: { userId: payload.sub, token: newRefreshToken, expiresAt },
  });

  const accessToken = signAccessToken({ sub: stored.user.id, role: stored.user.role });

  res.cookie(REFRESH_COOKIE, newRefreshToken, cookieOptions());
  return ok(res, { accessToken });
}

export async function logout(req: Request, res: Response) {
  const token: string | undefined = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await prisma.refreshToken
      .updateMany({
        where: { token, revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => {});
  }
  res.clearCookie(REFRESH_COOKIE);
  return ok(res, null, "Logged out successfully");
}

export async function me(req: Request, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.sub },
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
      verification: { select: { status: true, submittedAt: true, reviewNote: true } },
    },
  });
  if (!user) return fail(res, "User not found", 404);
  return ok(res, user);
}
