import express from "express";
import {
  login,
  logout,
  refresh,
  register,
} from "../../Controllers/authControllers/authController.js";
import rateLimiter from "../../Middleware/rateLimiter.middleware.js";

const router = express.Router();

//authRoutes
router.post("/register", register);
router.post("/login", rateLimiter, login);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;
