import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { auditLog } from "../middleware/auditLog";
import { CreateUniversitySchema, UpdateUniversitySchema } from "@prizecampaign/shared";
import * as ctrl from "../controllers/universities.controller";

const router = Router();

// Public
router.get("/", ctrl.listUniversities);

// Admin only
router.get("/admin", authenticate, requireAdmin, ctrl.listUniversitiesAdmin);
router.post(
  "/",
  authenticate,
  requireAdmin,
  validate(CreateUniversitySchema),
  auditLog("CREATE_UNIVERSITY", "university"),
  ctrl.createUniversity
);
router.patch(
  "/:id",
  authenticate,
  requireAdmin,
  validate(UpdateUniversitySchema),
  auditLog("UPDATE_UNIVERSITY", "university"),
  ctrl.updateUniversity
);

export default router;
