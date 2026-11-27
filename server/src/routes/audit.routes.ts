import { Router } from "express";
import { authenticate, requireAdmin } from "../middleware/auth";
import * as ctrl from "../controllers/audit.controller";

const router = Router();
router.get("/", authenticate, requireAdmin, ctrl.listAuditLog);

export default router;
