"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateProductionEnv = validateProductionEnv;
const v4_1 = require("zod/v4");
const pino_logger_1 = require("../lib/pino-logger");
const productionSchema = v4_1.z.object({
    NODE_ENV: v4_1.z.enum(["development", "production", "test"]),
    PORT: v4_1.z.coerce.number().int().positive().default(3000),
    HOST: v4_1.z.string().default("0.0.0.0"),
    DATABASE_URL: v4_1.z.string().url("DATABASE_URL must be a valid connection string"),
    JWT_SECRET: v4_1.z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_REFRESH_SECRET: v4_1.z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
    COOKIE_SECRET: v4_1.z.string().min(32, "COOKIE_SECRET must be at least 32 characters"),
    CLOUDINARY_CLOUD_NAME: v4_1.z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
    CLOUDINARY_API_KEY: v4_1.z.string().min(1, "CLOUDINARY_API_KEY is required"),
    CLOUDINARY_API_SECRET: v4_1.z.string().min(1, "CLOUDINARY_API_SECRET is required"),
    APP_URL: v4_1.z.string().url().default("http://localhost:3000"),
    REDIS_URL: v4_1.z.string().optional(),
    LOG_LEVEL: v4_1.z.enum(["debug", "info", "warn", "error"]).default("info"),
    LOG_DIR: v4_1.z.string().default("./logs"),
    CORS_ORIGIN: v4_1.z.string().default("*"),
    RATE_LIMIT_WINDOW_MS: v4_1.z.coerce.number().default(60000),
    RATE_LIMIT_MAX_REQUESTS: v4_1.z.coerce.number().default(60),
    BACKUP_CRON: v4_1.z.string().optional(),
    BACKUP_RETENTION_DAYS: v4_1.z.coerce.number().default(7),
    SENTRY_DSN: v4_1.z.string().optional(),
});
function validateProductionEnv() {
    const result = productionSchema.safeParse(process.env);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`);
        pino_logger_1.logger.error("❌ Invalid production environment variables:\n" + errors.join("\n"));
        process.exit(1);
    }
    const env = result.data;
    if (env.JWT_SECRET.length < 32) {
        pino_logger_1.logger.error("❌ JWT_SECRET must be at least 32 characters");
        process.exit(1);
    }
    const hasUpper = /[A-Z]/.test(env.JWT_SECRET);
    const hasLower = /[a-z]/.test(env.JWT_SECRET);
    const hasNumber = /[0-9]/.test(env.JWT_SECRET);
    const hasSpecial = /[^A-Za-z0-9]/.test(env.JWT_SECRET);
    if (!(hasUpper && hasLower && hasNumber && hasSpecial)) {
        pino_logger_1.logger.warn("⚠️  JWT_SECRET should contain uppercase, lowercase, numbers, and special characters");
    }
    pino_logger_1.logger.info("✅ Production environment validated successfully");
    return env;
}
//# sourceMappingURL=production-validator.js.map