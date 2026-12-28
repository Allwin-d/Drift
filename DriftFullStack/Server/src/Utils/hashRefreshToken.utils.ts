import { createHmac } from "node:crypto";

export const hashRefreshToken = (refreshToken: string) => {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) throw new Error("REFRESH_TOKEN_SECRET is not configured");
  return createHmac("sha256", secret).update(refreshToken).digest("hex");
};
