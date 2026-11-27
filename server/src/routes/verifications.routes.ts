import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { auditLog } from "../middleware/auditLog";
import * as ctrl from "../controllers/verifications.controller";

const router = Router();

// User
router.post("/submit", authenticate, ctrl.submitVerification);

// Admin
router.get("/", authenticate, requireAdmin, ctrl.listVerifications);
router.patch(
  "/:id/review",
  authenticate,
  requireAdmin,
  auditLog("REVIEW_VERIFICATION", "verification"),
  ctrl.reviewVerification
);

export default router;
