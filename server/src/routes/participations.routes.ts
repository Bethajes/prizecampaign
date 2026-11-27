import { Router } from "express";
import { authenticate } from "../middleware/auth";
import * as ctrl from "../controllers/participations.controller";

const router = Router();

router.post("/join", authenticate, ctrl.joinCampaign);
router.get("/mine", authenticate, ctrl.myParticipations);

export default router;
