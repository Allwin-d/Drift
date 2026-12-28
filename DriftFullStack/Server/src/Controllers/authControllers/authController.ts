import type { NextFunction, Request, Response } from "express";
import User from "../../Models/UserModel/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { hashRefreshToken } from "../../Utils/hashRefreshToken.utils.js";
import { generateRefreshToken } from "../../Utils/generateRefreshToken.utils.js";
import Refresh from "../../Models/RefreshTokenSchema/RefreshToken.js";
import mongoose from "mongoose";
import { getAccessTokenSecret } from "../../Utils/getAccessTokenSecret.utils.js";

const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findOne({ email }); //This once gets the email that matches the userEmail
    if (user) {
      return res.status(400).json({
        //400 Bad Request
        success: false,
        message: "Invalid Credentials",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    const UserData = await User.create({
      name,
      email,
      passwordHash: hashPassword,
    });

    return res.status(201).json({
      success: true,
      message: "User Registered Successfully",
      data: {
        _id: UserData._id,
        name: UserData.name,
        email: UserData.email,
        createdAt: UserData.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }); //finding whether the email actually exist or not...

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "UnAuthorized",
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.passwordHash); //checks whether the user entered password and the password in the DB are same
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "UnAuthorized",
      });
    }

    const SECRET_KEY = getAccessTokenSecret();
    if (!SECRET_KEY) {
      throw new Error("Secret Key not Found");
    }
    const token = jwt.sign(
      //ACCESS TOKEN GENERATION LASTING FOR 1 HOUR
      //jwt.sign received 3 arguments , first arg receives payload , second received secret key and third receives expiration time
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      SECRET_KEY,
      { expiresIn: "15m" },
    );

    const refreshToken = generateRefreshToken();

    const hashedRefreshToken = hashRefreshToken(refreshToken);

    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await Refresh.create({
      userId: user._id,
      tokenHash: hashedRefreshToken,
      expiresAt: expiryDate,
    });

    return res
      .cookie("refreshToken", refreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
      })
      .status(200)
      .json({
        success: true,
        message: "User LoggedIn Successfully",
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
        },
        accessToken: token,
      });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Get refresh token from HTTP-only cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    // 2. Hash the received refresh token
    const hashedToken = hashRefreshToken(refreshToken);

    // 3. Find the existing refresh token in MongoDB
    const refreshDocument = await Refresh.findOne({
      tokenHash: hashedToken,
      revoked: false,
      expiresAt: { $gt: new Date() },
    });

    if (!refreshDocument) {
      return res.status(401).json({
        success: false,
        message: "Invalid, expired or revoked refresh token",
      });
    }

    // 4. Find the associated user
    const user = await User.findById(refreshDocument.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // 5. Get access token secret
    const SECRET_KEY = getAccessTokenSecret();

    if (!SECRET_KEY) {
      throw new Error("Access Secret Key not Found");
    }

    // 6. Generate new access token
    const newAccessToken = jwt.sign(
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      SECRET_KEY,
      { expiresIn: "15m" },
    );

    // 7. Generate a new refresh token
    const newRefreshToken = generateRefreshToken();

    // 8. Hash the new refresh token
    const newHashedToken = hashRefreshToken(newRefreshToken);

    // 9. Calculate new refresh token expiry
    const expiryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // 10. Rotate refresh token using MongoDB transaction
    const session = await mongoose.startSession();

    let rotationSucceeded = false;

    try {
      await session.withTransaction(async () => {
        rotationSucceeded = false;

        // Revoke the old refresh token
        const revokeResult = await Refresh.updateOne(
          {
            _id: refreshDocument._id,
            revoked: false,
            expiresAt: { $gt: new Date() },
          },
          {
            $set: { revoked: true },
          },
          { session },
        );

        // Ensure the old token was successfully revoked
        if (revokeResult.modifiedCount !== 1) {
          return;
        }

        // Store the new refresh token hash
        await Refresh.create(
          [
            {
              userId: user._id,
              tokenHash: newHashedToken,
              expiresAt: expiryDate,
              revoked: false,
            },
          ],
          { session },
        );

        rotationSucceeded = true;
      });
    } finally {
      await session.endSession();
    }

    if (!rotationSucceeded) {
      return res.status(401).json({
        success: false,
        message: "Refresh token has already been used",
      });
    }

    // 11. Send new refresh token through HTTP-only cookie
    return res
      .cookie("refreshToken", newRefreshToken, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
      })
      .status(200)
      .json({
        success: true,
        message: "Access token refreshed successfully",
        accessToken: newAccessToken,
      });
  } catch (error) {
    next(error);
  }
};

const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 1. Get refresh token from HTTP-only cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(200).json({
        success: true,
        message: "User already logged out",
      });
    }

    // 2. Hash the refresh token
    const hashedToken = hashRefreshToken(refreshToken);

    // 3. Revoke the refresh token in database
    await Refresh.findOneAndUpdate(
      {
        tokenHash: hashedToken,
        revoked: false,
      },
      {
        $set: { revoked: true },
      },
    );

    // 4. Clear the refresh token cookie
    return res
      .clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/api/auth",
      })
      .status(200)
      .json({
        success: true,
        message: "User logged out successfully",
      });
  } catch (error) {
    next(error);
  }
};

export { register, login, refresh, logout };
