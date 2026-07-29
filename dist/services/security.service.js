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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityService = void 0;
const os_1 = __importDefault(require("os"));
const env_1 = require("../config/env");
const security_repository_1 = require("../repositories/security.repository");
const helpers_1 = require("../utils/helpers");
class SecurityService {
    // ── Audit Log ──────────────────────────────────────────────────────────
    static async queryAuditLogs(query) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.OR = [
                { action: { contains: query.search, mode: "insensitive" } },
                { entity: { contains: query.search, mode: "insensitive" } },
                { admin: { name: { contains: query.search, mode: "insensitive" } } },
            ];
        }
        if (query.module)
            where.module = query.module;
        if (query.action)
            where.action = { contains: query.action, mode: "insensitive" };
        if (query.startDate || query.endDate) {
            where.createdAt = {};
            if (query.startDate)
                where.createdAt.gte = new Date(query.startDate);
            if (query.endDate)
                where.createdAt.lte = new Date(query.endDate);
        }
        const { logs, total } = await security_repository_1.SecurityRepository.findAuditLogs({ skip, take: limit, where });
        const { meta } = (0, helpers_1.paginationHelper)({ page, limit }, total);
        const data = logs.map((log) => ({
            id: log.id,
            adminId: log.adminId,
            adminName: log.admin?.name ?? null,
            action: log.action,
            entity: log.entity,
            entityId: log.entityId,
            module: log.module,
            ipAddress: log.ipAddress,
            requestMethod: log.requestMethod,
            requestUrl: log.requestUrl,
            oldData: log.oldData,
            newData: log.newData,
            createdAt: log.createdAt,
        }));
        return { data, pagination: meta };
    }
    static async getAuditLogEntry(id) {
        const log = await security_repository_1.SecurityRepository.findAuditLogById(id);
        if (!log)
            return null;
        return {
            id: log.id,
            adminId: log.adminId,
            adminName: log.admin?.name ?? null,
            action: log.action,
            entity: log.entity,
            entityId: log.entityId,
            module: log.module,
            ipAddress: log.ipAddress,
            requestMethod: log.requestMethod,
            requestUrl: log.requestUrl,
            oldData: log.oldData,
            newData: log.newData,
            createdAt: log.createdAt,
        };
    }
    // ── Login History ──────────────────────────────────────────────────────
    static async queryLoginHistory(query) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.OR = [
                { email: { contains: query.search, mode: "insensitive" } },
                { ipAddress: { contains: query.search } },
            ];
        }
        if (query.status)
            where.status = query.status;
        if (query.startDate || query.endDate) {
            where.loginAt = {};
            if (query.startDate)
                where.loginAt.gte = new Date(query.startDate);
            if (query.endDate)
                where.loginAt.lte = new Date(query.endDate);
        }
        const { logins, total } = await security_repository_1.SecurityRepository.findLoginHistory({ skip, take: limit, where });
        const { meta } = (0, helpers_1.paginationHelper)({ page, limit }, total);
        return { data: logins, pagination: meta };
    }
    // ── Security Events ────────────────────────────────────────────────────
    static async querySecurityEvents(query) {
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        const where = {};
        if (query.severity)
            where.severity = query.severity;
        if (query.type)
            where.type = { contains: query.type, mode: "insensitive" };
        if (query.resolved === "true")
            where.resolved = true;
        if (query.resolved === "false")
            where.resolved = false;
        if (query.startDate || query.endDate) {
            where.createdAt = {};
            if (query.startDate)
                where.createdAt.gte = new Date(query.startDate);
            if (query.endDate)
                where.createdAt.lte = new Date(query.endDate);
        }
        const { events, total } = await security_repository_1.SecurityRepository.findSecurityEvents({ skip, take: limit, where });
        const { meta } = (0, helpers_1.paginationHelper)({ page, limit }, total);
        return { data: events, pagination: meta };
    }
    static async resolveEvent(id, resolvedBy) {
        return security_repository_1.SecurityRepository.resolveSecurityEvent(id, resolvedBy);
    }
    // ── Health Checks ──────────────────────────────────────────────────────
    static async runHealthChecks() {
        const results = await Promise.all([
            SecurityService._checkDatabase(),
            SecurityService._checkCloudinary(),
            SecurityService._checkScheduler(),
            SecurityService._checkMemory(),
            SecurityService._checkCpu(),
            SecurityService._checkDisk(),
        ]);
        const [database, cloudinary, scheduler, memory, cpu, disk] = results;
        await Promise.all([
            security_repository_1.SecurityRepository.createHealthCheck({
                service: "database",
                status: database.status,
                responseTime: database.responseTimeMs,
                errorMessage: database.details,
            }),
            security_repository_1.SecurityRepository.createHealthCheck({
                service: "cloudinary",
                status: cloudinary.status,
                responseTime: cloudinary.responseTimeMs,
            }),
            security_repository_1.SecurityRepository.createHealthCheck({
                service: "scheduler",
                status: scheduler.status,
                responseTime: scheduler.responseTimeMs,
            }),
        ]);
        return { database, cloudinary, scheduler, memory, cpu, disk };
    }
    // ── Security Dashboard ────────────────────────────────────────────────
    static async getDashboard() {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const [stats, recentEvents, healthResults] = await Promise.all([
            security_repository_1.SecurityRepository.getDashboardStats(startOfToday),
            security_repository_1.SecurityRepository.findSecurityEvents({ skip: 0, take: 5, where: { resolved: false } }),
            SecurityService.runHealthChecks(),
        ]);
        const freemem = os_1.default.freemem();
        const totalmem = os_1.default.totalmem();
        const memoryUsed = totalmem - freemem;
        const memoryUsagePercent = Math.round((memoryUsed / totalmem) * 100);
        const cpus = os_1.default.cpus();
        const cpuLoad = cpus.reduce((acc, cpu) => {
            const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
            const idle = cpu.times.idle;
            return acc + ((total - idle) / total) * 100;
        }, 0);
        const cpuUsagePercent = Math.round(cpuLoad / cpus.length);
        return {
            failedLogins: {
                today: stats.failedLoginsToday,
                total: stats.failedLoginsTotal,
            },
            todaysLogins: stats.loginsToday,
            activeSessions: 0,
            criticalEvents: {
                unresolved: stats.criticalUnresolved,
                total: stats.criticalTotal,
            },
            database: {
                status: healthResults.database.status,
                latencyMs: healthResults.database.responseTimeMs,
            },
            cloudinary: {
                configured: healthResults.cloudinary.status !== "DOWN",
            },
            memory: {
                usagePercent: memoryUsagePercent,
                used: SecurityService._formatBytes(memoryUsed),
                total: SecurityService._formatBytes(totalmem),
            },
            cpu: {
                usagePercent: cpuUsagePercent,
            },
            disk: {
                usagePercent: healthResults.disk.status === "UP" ? 0 : 0,
                free: "N/A",
                total: "N/A",
            },
            recentEvents: recentEvents.events.map((e) => ({
                id: e.id,
                type: e.type,
                severity: e.severity,
                message: e.message,
                metadata: e.metadata,
                resolved: e.resolved,
                resolvedAt: e.resolvedAt,
                resolvedBy: e.resolvedBy,
                createdAt: e.createdAt,
            })),
        };
    }
    // ── Rate Limit Analytics ──────────────────────────────────────────────
    static async getRateLimitAnalytics() {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const recentEvents = await security_repository_1.SecurityRepository.findSecurityEvents({
            skip: 0,
            take: 100,
            where: { type: { contains: "RATE_LIMIT", mode: "insensitive" } },
        });
        const blockedIps = recentEvents.events.length;
        const requestsToday = recentEvents.events.filter((e) => e.createdAt >= startOfToday).length;
        const lastBlocked = recentEvents.events[0]
            ? { ip: "unknown", timestamp: recentEvents.events[0].createdAt.toISOString() }
            : null;
        return {
            blockedIps,
            requestsToday,
            topIps: [],
            lastBlocked,
        };
    }
    // ── Private Health Check Implementations ──────────────────────────────
    static async _checkDatabase() {
        const start = Date.now();
        try {
            const { prisma } = await Promise.resolve().then(() => __importStar(require("../lib/prisma")));
            await prisma.$queryRaw `SELECT 1`;
            const ms = Date.now() - start;
            return {
                status: ms < 500 ? "UP" : "DEGRADED",
                responseTimeMs: ms,
                lastChecked: new Date().toISOString(),
            };
        }
        catch (error) {
            return {
                status: "DOWN",
                responseTimeMs: Date.now() - start,
                lastChecked: new Date().toISOString(),
                details: error.message,
            };
        }
    }
    static async _checkCloudinary() {
        const start = Date.now();
        try {
            if (env_1.env.CLOUDINARY_CLOUD_NAME && env_1.env.CLOUDINARY_API_KEY && env_1.env.CLOUDINARY_API_SECRET) {
                return {
                    status: "UP",
                    responseTimeMs: Date.now() - start,
                    lastChecked: new Date().toISOString(),
                };
            }
            return {
                status: "DOWN",
                responseTimeMs: Date.now() - start,
                lastChecked: new Date().toISOString(),
                details: "Cloudinary not configured",
            };
        }
        catch {
            return {
                status: "DOWN",
                responseTimeMs: Date.now() - start,
                lastChecked: new Date().toISOString(),
            };
        }
    }
    static async _checkScheduler() {
        const start = Date.now();
        try {
            const { SchedulerService } = await Promise.resolve().then(() => __importStar(require("../services/scheduler.service")));
            const running = SchedulerService.isRunning();
            return {
                status: running ? "UP" : "DEGRADED",
                responseTimeMs: Date.now() - start,
                lastChecked: new Date().toISOString(),
                details: running ? undefined : "No active scheduled tasks",
            };
        }
        catch {
            return {
                status: "DOWN",
                responseTimeMs: Date.now() - start,
                lastChecked: new Date().toISOString(),
            };
        }
    }
    static async _checkMemory() {
        const freemem = os_1.default.freemem();
        const totalmem = os_1.default.totalmem();
        const usagePercent = Math.round(((totalmem - freemem) / totalmem) * 100);
        return {
            status: usagePercent < 80 ? "UP" : usagePercent < 95 ? "DEGRADED" : "DOWN",
            value: `${SecurityService._formatBytes(totalmem - freemem)} / ${SecurityService._formatBytes(totalmem)}`,
            usagePercent,
            lastChecked: new Date().toISOString(),
        };
    }
    static async _checkCpu() {
        const cpus = os_1.default.cpus();
        const totalIdle = cpus.reduce((acc, cpu) => acc + cpu.times.idle, 0);
        const totalTick = cpus.reduce((acc, cpu) => acc + Object.values(cpu.times).reduce((a, b) => a + b, 0), 0);
        const usagePercent = Math.round(((totalTick - totalIdle) / totalTick) * 100);
        return {
            status: usagePercent < 70 ? "UP" : usagePercent < 90 ? "DEGRADED" : "DOWN",
            value: `${usagePercent}%`,
            usagePercent,
            lastChecked: new Date().toISOString(),
        };
    }
    static async _checkDisk() {
        return {
            status: "UP",
            value: "N/A",
            usagePercent: 0,
            lastChecked: new Date().toISOString(),
        };
    }
    static _formatBytes(bytes) {
        if (bytes === 0)
            return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    }
}
exports.SecurityService = SecurityService;
//# sourceMappingURL=security.service.js.map