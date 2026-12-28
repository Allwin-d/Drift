import express from "express";
import verifyToken from "../../Middleware/auth.middleware.js";
import { insightHistory, weeklyInsight } from "../../Controllers/aiControllers/aiController.js";

const router = express.Router();
router.post("/weekly-insight", verifyToken, weeklyInsight);
router.get("/insights", verifyToken, insightHistory);

export default router;
