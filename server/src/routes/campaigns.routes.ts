import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { auditLog } from "../middleware/auditLog";
import { CreateCampaignSchema } from "@prizecampaign/shared";
import * as ctrl from "../controllers/campaigns.controller";

const router = Router();

// Public
router.get("/", ctrl.listCampaigns);
router.get("/config", ctrl.getSystemConfig);
router.get("/:slug", ctrl.getCampaign);

// Admin only
router.get("/admin/all", authenticate, requireAdmin, ctrl.listCampaignsAdmin);
router.post(
  "/",
  authenticate,
  requireAdmin,
  validate(CreateCampaignSchema),
  auditLog("CREATE_CAMPAIGN", "campaign"),
  ctrl.createCampaign
);
router.patch(
  "/:id",
  authenticate,
  requireAdmin,
  auditLog("UPDATE_CAMPAIGN", "campaign"),
  ctrl.updateCampaign
);
router.patch(
  "/:id/status",
  authenticate,
  requireAdmin,
  auditLog("UPDATE_CAMPAIGN_STATUS", "campaign"),
  ctrl.setCampaignStatus
);

// System config (admin)
router.patch(
  "/system/config",
  authenticate,
  requireAdmin,
  auditLog("UPDATE_SYSTEM_CONFIG", "systemConfig"),
  ctrl.updateSystemConfig
);

export default router;
