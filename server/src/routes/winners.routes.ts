import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { auditLog } from "../middleware/auditLog";
import * as ctrl from "../controllers/winners.controller";

const router = Router();

// Public
router.get("/", ctrl.listWinners);

// Admin
router.post(
  "/",
  authenticate,
  requireAdmin,
  auditLog("UPSERT_WINNER", "winnerAnnouncement"),
  ctrl.upsertWinnerAnnouncement
);
router.get("/:campaignId/admin", authenticate, requireAdmin, ctrl.getWinnerAdmin);

export default router;
