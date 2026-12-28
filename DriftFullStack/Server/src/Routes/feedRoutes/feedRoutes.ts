import express from "express";
import verifyToken from "../../Middleware/auth.middleware.js";
import { getFeed } from "../../Controllers/feedControllers/feedController.js";

const router = express.Router();
router.get("/", verifyToken, getFeed);

export default router;
