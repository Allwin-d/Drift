import express from "express";
import verifyToken from "../../Middleware/auth.middleware.js";
import { getMe, updateMe } from "../../Controllers/userControllers/userController.js";

const router = express.Router();
router.get("/me", verifyToken, getMe);
router.patch("/me", verifyToken, updateMe);

export default router;
