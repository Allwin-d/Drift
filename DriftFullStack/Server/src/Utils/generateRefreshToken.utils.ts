import { randomBytes } from "node:crypto";

export const generateRefreshToken = () => {
  return randomBytes(32).toString("hex");
};
