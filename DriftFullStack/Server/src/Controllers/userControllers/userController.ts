import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import User from "../../Models/UserModel/User.js";
import Refresh from "../../Models/RefreshTokenSchema/RefreshToken.js";
import type { userType } from "../entryControllers/entryController.types.js";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(128).optional(),
}).refine((value) => !(value.newPassword && !value.currentPassword), "Current password is required");

export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = updateSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ success: false, message: "Invalid request", errors: result.error.issues });
    const authUser = req.user as userType;
    const user = await User.findById(authUser._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (result.data.name) user.name = result.data.name;
    if (result.data.newPassword) {
      const matches = await bcrypt.compare(result.data.currentPassword ?? "", user.passwordHash);
      if (!matches) return res.status(401).json({ success: false, message: "Current password is incorrect" });
      user.passwordHash = await bcrypt.hash(result.data.newPassword, 10);
      await Refresh.updateMany({ userId: user._id, revoked: false }, { $set: { revoked: true } });
    }
    await user.save();
    return res.status(200).json({ success: true, data: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt } });
  } catch (error) { next(error); }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authUser = req.user as userType;
    const user = await User.findById(authUser._id).select("-passwordHash -refreshToken");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, data: user });
  } catch (error) { next(error); }
};
