import { createHmac } from "node:crypto";

export const hashRefreshToken = (refreshToken: string) => {
  const secret =
    process.env.REFRESH_TOKEN_SECRET ??
    process.env.JWT_REFRESH_SECRET_KEY;
  if (!secret) {
    throw new Error(
      "REFRESH_TOKEN_SECRET or JWT_REFRESH_SECRET_KEY is not configured",
    );
  }
  return createHmac("sha256", secret).update(refreshToken).digest("hex");
};
