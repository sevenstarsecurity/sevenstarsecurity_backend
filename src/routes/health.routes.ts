import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { prisma } from "@/lib/prisma";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const start = Date.now();
  let dbStatus = "healthy";
  let dbLatency = null;
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatency = Date.now() - dbStart;
    if (dbLatency > 500) dbStatus = "degraded";
  } catch { dbStatus = "unhealthy"; }
  return {
    success: true,
    data: {
      status: dbStatus === "unhealthy" ? "degraded" : "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: { database: dbStatus },
      responseTime: Date.now() - start,
    },
    statusCode: dbStatus === "unhealthy" ? 503 : 200,
  };
}));

export { router };
