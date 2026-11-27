import { Router } from "express";
import { authenticate } from "../middleware/auth";
import * as ctrl from "../controllers/notifications.controller";

const router = Router();

router.get("/", authenticate, ctrl.getMyNotifications);
router.patch("/read", authenticate, ctrl.markRead);

export default router;
