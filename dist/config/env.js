"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    DATABASE_URL: zod_1.z.string().min(1, "DATABASE_URL is required"),
    JWT_SECRET: zod_1.z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 characters"),
    COOKIE_SECRET: zod_1.z.string().min(32, "COOKIE_SECRET must be at least 32 characters"),
    CLOUDINARY_CLOUD_NAME: zod_1.z.string().min(1, "CLOUDINARY_CLOUD_NAME is required"),
    CLOUDINARY_API_KEY: zod_1.z.string().min(1, "CLOUDINARY_API_KEY is required"),
    CLOUDINARY_API_SECRET: zod_1.z.string().min(1, "CLOUDINARY_API_SECRET is required"),
    NODE_ENV: zod_1.z
        .enum(["development", "production", "test"])
        .default("development"),
    APP_URL: zod_1.z.string().url("APP_URL must be a valid URL").default("http://localhost:3000"),
    REDIS_URL: zod_1.z.string().optional(),
    LOG_LEVEL: zod_1.z.enum(["debug", "info", "warn", "error"]).default("info"),
    CORS_ORIGIN: zod_1.z.string().default("*"),
    SENTRY_DSN: zod_1.z.string().optional(),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    HOST: zod_1.z.string().default("0.0.0.0"),
});
const _env = envSchema.safeParse(process.env);
if (!_env.success) {
    console.error("❌ Invalid environment variables:");
    for (const issue of _env.error.issues) {
        console.error(`   - ${issue.path.join(".")}: ${issue.message}`);
    }
    throw new Error("Invalid environment variables");
}
exports.env = _env.data;
//# sourceMappingURL=env.js.map