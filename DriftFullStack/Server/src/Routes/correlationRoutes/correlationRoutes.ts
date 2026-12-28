import express from "express";
import verifyToken from "../../Middleware/auth.middleware.js";
import { correlationSummary, dayOfWeekCorrelation, locationTypeCorrelation, timeOfDayCorrelation, weatherCorrelation } from "../../Controllers/correlationControllers/correlationController.js";

const router = express.Router();
router.get("/summary", verifyToken, correlationSummary);
router.get("/weather", verifyToken, weatherCorrelation);
router.get("/time-of-day", verifyToken, timeOfDayCorrelation);
router.get("/day-of-week", verifyToken, dayOfWeekCorrelation);
router.get("/location-type", verifyToken, locationTypeCorrelation);

export default router;
