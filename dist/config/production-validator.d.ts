import { z } from "zod/v4";
declare const productionSchema: z.ZodObject<{
    NODE_ENV: z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
    }>;
    PORT: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    HOST: z.ZodDefault<z.ZodString>;
    DATABASE_URL: z.ZodString;
    JWT_SECRET: z.ZodString;
    JWT_REFRESH_SECRET: z.ZodString;
    COOKIE_SECRET: z.ZodString;
    CLOUDINARY_CLOUD_NAME: z.ZodString;
    CLOUDINARY_API_KEY: z.ZodString;
    CLOUDINARY_API_SECRET: z.ZodString;
    APP_URL: z.ZodDefault<z.ZodString>;
    REDIS_URL: z.ZodOptional<z.ZodString>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<{
        error: "error";
        debug: "debug";
        info: "info";
        warn: "warn";
    }>>;
    LOG_DIR: z.ZodDefault<z.ZodString>;
    CORS_ORIGIN: z.ZodDefault<z.ZodString>;
    RATE_LIMIT_WINDOW_MS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    RATE_LIMIT_MAX_REQUESTS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    BACKUP_CRON: z.ZodOptional<z.ZodString>;
    BACKUP_RETENTION_DAYS: z.ZodDefault<z.ZodCoercedNumber<unknown>>;
    SENTRY_DSN: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type ProductionEnv = z.infer<typeof productionSchema>;
export declare function validateProductionEnv(): ProductionEnv;
export {};
//# sourceMappingURL=production-validator.d.ts.map