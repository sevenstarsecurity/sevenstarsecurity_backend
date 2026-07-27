import { logger } from "@/lib/pino-logger";
import { env } from "@/config/env";
import { SettingsService } from "@/services/settings.service";
import { SchedulerService } from "@/services/scheduler.service";

export async function runStartupChecks(): Promise<void> {
  logger.info("🚀 Starting Seven Star Security Backend...");

  // 1. Environment validation
  logger.info(`   Environment: ${env.NODE_ENV}`);
  logger.info(`   App URL: ${env.APP_URL}`);

  // 2. Database connection check
  try {
    const { prisma } = await import("@/lib/prisma");
    await prisma.$queryRaw`SELECT 1`;
    logger.info("   ✅ Database: Connected");
  } catch (error) {
    logger.error({ err: error instanceof Error ? error : new Error(String(error)) }, "   ❌ Database: Connection failed");
    if (env.NODE_ENV === "production") {
      process.exit(1);
    }
  }

  // 3. Cloudinary configuration check
  const cloudinaryConfigured = !!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
  logger.info(cloudinaryConfigured ? "   ✅ Cloudinary: Configured" : "   ❌ Cloudinary: Missing configuration");

  // 4. Initialize default settings
  try {
    await SettingsService.initializeDefaults();
    logger.info("   ✅ Settings: Defaults initialized");
  } catch (error) {
    logger.warn({ err: error instanceof Error ? error : new Error(String(error)) }, "   ⚠️  Settings: Could not initialize defaults");
  }

  // 5. Initialize scheduler
  try {
    await SchedulerService.initialize();
    logger.info("   ✅ Scheduler: Initialized");
  } catch (error) {
    logger.warn({ err: error instanceof Error ? error : new Error(String(error)) }, "   ⚠️  Scheduler: Could not initialize");
  }

  // 6. Cache provider check
  const cacheType = process.env.REDIS_URL ? "Redis" : "Memory";
  logger.info(`   ✅ Cache: Using ${cacheType} provider`);

  logger.info("✅ Startup checks complete. Server is ready.");
}
