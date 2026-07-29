"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecurityRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class SecurityRepository {
    // ── Audit Log ──────────────────────────────────────────────────────────
    static async findAuditLogs(params) {
        const [logs, total] = await Promise.all([
            prisma_1.default.activityLog.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: { createdAt: "desc" },
                include: { admin: { select: { name: true } } },
            }),
            prisma_1.default.activityLog.count({ where: params.where }),
        ]);
        return { logs, total };
    }
    static async findAuditLogById(id) {
        return prisma_1.default.activityLog.findUnique({
            where: { id },
            include: { admin: { select: { name: true, email: true } } },
        });
    }
    // ── Login History ──────────────────────────────────────────────────────
    static async createLoginHistory(data) {
        return prisma_1.default.loginHistory.create({ data });
    }
    static async findLoginHistory(params) {
        const [logins, total] = await Promise.all([
            prisma_1.default.loginHistory.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: { loginAt: "desc" },
            }),
            prisma_1.default.loginHistory.count({ where: params.where }),
        ]);
        return { logins, total };
    }
    static async countLoginByStatus(status, since) {
        const where = { status };
        if (since)
            where.loginAt = { gte: since };
        return prisma_1.default.loginHistory.count({ where });
    }
    // ── Security Events ────────────────────────────────────────────────────
    static async createSecurityEvent(data) {
        return prisma_1.default.securityEvent.create({ data });
    }
    static async findSecurityEvents(params) {
        const [events, total] = await Promise.all([
            prisma_1.default.securityEvent.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: { createdAt: "desc" },
            }),
            prisma_1.default.securityEvent.count({ where: params.where }),
        ]);
        return { events, total };
    }
    static async findSecurityEventById(id) {
        return prisma_1.default.securityEvent.findUnique({ where: { id } });
    }
    static async resolveSecurityEvent(id, resolvedBy) {
        return prisma_1.default.securityEvent.update({
            where: { id },
            data: { resolved: true, resolvedAt: new Date(), resolvedBy },
        });
    }
    static async countUnresolvedCritical() {
        return prisma_1.default.securityEvent.count({
            where: { resolved: false, severity: "CRITICAL" },
        });
    }
    static async countSecurityEvents(since) {
        const where = {};
        if (since)
            where.createdAt = { gte: since };
        return prisma_1.default.securityEvent.count({ where });
    }
    // ── Health Checks ─────────────────────────────────────────────────────
    static async createHealthCheck(data) {
        return prisma_1.default.healthCheck.create({ data });
    }
    static async findLatestHealthChecks() {
        const services = await prisma_1.default.healthCheck.findMany({
            distinct: ["service"],
            orderBy: { checkedAt: "desc" },
            take: 10,
        });
        const results = [];
        for (const s of services) {
            const latest = await prisma_1.default.healthCheck.findFirst({
                where: { service: s.service },
                orderBy: { checkedAt: "desc" },
            });
            if (latest)
                results.push(latest);
        }
        return results;
    }
    // ── Dashboard Aggregates ──────────────────────────────────────────────
    static async getDashboardStats(since) {
        const [failedLoginsToday, failedLoginsTotal, loginsToday, criticalUnresolved, criticalTotal] = await Promise.all([
            prisma_1.default.loginHistory.count({
                where: { status: "FAILED", loginAt: { gte: since } },
            }),
            prisma_1.default.loginHistory.count({ where: { status: "FAILED" } }),
            prisma_1.default.loginHistory.count({
                where: { status: "SUCCESS", loginAt: { gte: since } },
            }),
            prisma_1.default.securityEvent.count({ where: { resolved: false, severity: "CRITICAL" } }),
            prisma_1.default.securityEvent.count({ where: { severity: "CRITICAL" } }),
        ]);
        return { failedLoginsToday, failedLoginsTotal, loginsToday, criticalUnresolved, criticalTotal };
    }
    // ── Activity Log ──────────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.SecurityRepository = SecurityRepository;
//# sourceMappingURL=security.repository.js.map