"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.runStartupChecks = runStartupChecks;
const pino_logger_1 = require("../lib/pino-logger");
const env_1 = require("../config/env");
const settings_service_1 = require("../services/settings.service");
const scheduler_service_1 = require("../services/scheduler.service");
async function runStartupChecks() {
    pino_logger_1.logger.info("🚀 Starting Seven Star Security Backend...");
    // 1. Environment validation
    pino_logger_1.logger.info(`   Environment: ${env_1.env.NODE_ENV}`);
    pino_logger_1.logger.info(`   App URL: ${env_1.env.APP_URL}`);
    // 2. Database connection check
    try {
        const { prisma } = await Promise.resolve().then(() => __importStar(require("../lib/prisma")));
        await prisma.$queryRaw `SELECT 1`;
        pino_logger_1.logger.info("   ✅ Database: Connected");
    }
    catch (error) {
        pino_logger_1.logger.error({ err: error instanceof Error ? error : new Error(String(error)) }, "   ❌ Database: Connection failed");
        if (env_1.env.NODE_ENV === "production") {
            process.exit(1);
        }
    }
    // 3. Cloudinary configuration check
    const cloudinaryConfigured = !!(env_1.env.CLOUDINARY_CLOUD_NAME && env_1.env.CLOUDINARY_API_KEY && env_1.env.CLOUDINARY_API_SECRET);
    pino_logger_1.logger.info(cloudinaryConfigured ? "   ✅ Cloudinary: Configured" : "   ❌ Cloudinary: Missing configuration");
    // 4. Initialize default settings
    try {
        await settings_service_1.SettingsService.initializeDefaults();
        pino_logger_1.logger.info("   ✅ Settings: Defaults initialized");
    }
    catch (error) {
        pino_logger_1.logger.warn({ err: error instanceof Error ? error : new Error(String(error)) }, "   ⚠️  Settings: Could not initialize defaults");
    }
    // 5. Initialize scheduler
    try {
        await scheduler_service_1.SchedulerService.initialize();
        pino_logger_1.logger.info("   ✅ Scheduler: Initialized");
    }
    catch (error) {
        pino_logger_1.logger.warn({ err: error instanceof Error ? error : new Error(String(error)) }, "   ⚠️  Scheduler: Could not initialize");
    }
    // 6. Cache provider check
    const cacheType = process.env.REDIS_URL ? "Redis" : "Memory";
    pino_logger_1.logger.info(`   ✅ Cache: Using ${cacheType} provider`);
    pino_logger_1.logger.info("✅ Startup checks complete. Server is ready.");
}
//# sourceMappingURL=startup-checks.js.map