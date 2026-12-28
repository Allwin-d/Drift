import { z } from "zod";

const envSchema = z.object({
  MONGODB_URI: z.string().min(1).optional(),
  MONGO_DB_CREDENTIALS: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(1).optional(),
  JWT_SECRET_KEY: z.string().min(1).optional(),
  ACCESS_TOKEN_SECRET: z.string().min(1).optional(),
  REFRESH_TOKEN_SECRET: z.string().min(1).optional(),
  JWT_REFRESH_SECRET_KEY: z.string().min(1).optional(),
  OPENWEATHER_API_KEY: z.string().min(1).optional(),
  OPEANWEATHER_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  CLIENT_URL: z.string().min(1).optional(),
}).refine((env) => Boolean(env.MONGODB_URI || env.MONGO_DB_CREDENTIALS), "MONGODB_URI or MONGO_DB_CREDENTIALS is required")
  .refine((env) => Boolean(env.JWT_SECRET || env.JWT_SECRET_KEY || env.ACCESS_TOKEN_SECRET), "JWT secret is required")
  .refine(
    (env) =>
      Boolean(env.REFRESH_TOKEN_SECRET || env.JWT_REFRESH_SECRET_KEY),
    "REFRESH_TOKEN_SECRET or JWT_REFRESH_SECRET_KEY is required",
  )
  .refine(
    (env) =>
      Boolean(env.OPENWEATHER_API_KEY || env.OPEANWEATHER_API_KEY),
    "OPENWEATHER_API_KEY (or legacy OPEANWEATHER_API_KEY) is required",
  );

export const validateEnv = () => {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid environment configuration: ${result.error.issues.map((issue) => issue.message).join("; ")}`);
  }
  return result.data;
};
