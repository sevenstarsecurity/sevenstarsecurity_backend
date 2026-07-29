"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const prisma_1 = require("../lib/prisma");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const start = Date.now();
    let dbStatus = "healthy";
    let dbLatency = null;
    try {
        const dbStart = Date.now();
        await prisma_1.prisma.$queryRaw `SELECT 1`;
        dbLatency = Date.now() - dbStart;
        if (dbLatency > 500)
            dbStatus = "degraded";
    }
    catch {
        dbStatus = "unhealthy";
    }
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
//# sourceMappingURL=health.routes.js.map