import { Router } from "express";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/auth";
import { RegisterSchema, LoginSchema } from "@prizecampaign/shared";
import * as ctrl from "../controllers/auth.controller";

const router = Router();

router.post("/register", validate(RegisterSchema), ctrl.register);
router.post("/login", validate(LoginSchema), ctrl.login);
router.post("/refresh", ctrl.refresh);
router.post("/logout", ctrl.logout);
router.get("/me", authenticate, ctrl.me);

export default router;
