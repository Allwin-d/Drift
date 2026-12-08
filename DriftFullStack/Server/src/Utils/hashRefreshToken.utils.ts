import { createHash } from "node:crypto";

export const hashRefreshToken = (refreshToken: string) => {
  const hashToken = createHash("sha256").update(refreshToken).digest("hex");
  return hashToken;
};
