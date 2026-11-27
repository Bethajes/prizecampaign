import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { auditLog } from "../middleware/auditLog";
import * as ctrl from "../controllers/users.controller";

const router = Router();

// Admin only
router.get("/", authenticate, requireAdmin, ctrl.listUsers);
router.get("/stats", authenticate, requireAdmin, ctrl.adminStats);
router.get("/:id", authenticate, requireAdmin, ctrl.getUser);
router.patch(
  "/:id/suspend",
  authenticate,
  requireAdmin,
  auditLog("SUSPEND_USER", "user"),
  ctrl.suspendUser
);
router.patch(
  "/:id/activate",
  authenticate,
  requireAdmin,
  auditLog("ACTIVATE_USER", "user"),
  ctrl.activateUser
);
router.patch(
  "/verifications/:id/review",
  authenticate,
  requireAdmin,
  auditLog("REVIEW_VERIFICATION", "verification"),
  ctrl.reviewVerification
);

export default router;
