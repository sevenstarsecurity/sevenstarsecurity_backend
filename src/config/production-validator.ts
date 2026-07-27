import { z } from "zod/v4";
import { logger } from "@/lib/pino-logger";

const productionSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]),
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),

  DATABASE_URL: z.string().url("DATABASE_URL must be a valid connection string"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
  COOKIE_SECRET: z.string().min(32, "COOKIE_SECRET must be at least 32 characters"),

  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required"),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required"),

  APP_URL: z.string().url().default("http://localhost:3000"),

  REDIS_URL: z.string().optional(),

  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  LOG_DIR: z.string().default("./logs"),

  CORS_ORIGIN: z.string().default("*"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(60),

  BACKUP_CRON: z.string().optional(),
  BACKUP_RETENTION_DAYS: z.coerce.number().default(7),

  SENTRY_DSN: z.string().optional(),
});

export type ProductionEnv = z.infer<typeof productionSchema>;

export function validateProductionEnv(): ProductionEnv {
  const result = productionSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues.map(
      (issue) => `  - ${issue.path.join(".")}: ${issue.message}`
    );
    logger.error("❌ Invalid production environment variables:\n" + errors.join("\n"));
    process.exit(1);
  }

  const env = result.data;

  if (env.JWT_SECRET.length < 32) {
    logger.error("❌ JWT_SECRET must be at least 32 characters");
    process.exit(1);
  }

  const hasUpper = /[A-Z]/.test(env.JWT_SECRET);
  const hasLower = /[a-z]/.test(env.JWT_SECRET);
  const hasNumber = /[0-9]/.test(env.JWT_SECRET);
  const hasSpecial = /[^A-Za-z0-9]/.test(env.JWT_SECRET);

  if (!(hasUpper && hasLower && hasNumber && hasSpecial)) {
    logger.warn("⚠️  JWT_SECRET should contain uppercase, lowercase, numbers, and special characters");
  }

  logger.info("✅ Production environment validated successfully");
  return env;
}
