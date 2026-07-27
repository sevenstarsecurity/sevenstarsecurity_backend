import os from "os";
import { Prisma } from "@prisma/client";
import { env } from "@/config/env";
import { SecurityRepository } from "@/repositories/security.repository";
import {
  AuditLogQuery,
  AuditLogEntry,
  PaginatedResponse,
  LoginHistoryQuery,
  LoginHistoryEntry,
  SecurityEventQuery,
  SecurityEventEntry,
  HealthSummary,
  ServiceCheck,
  ResourceCheck,
  SecurityDashboard,
  RateLimitAnalytics,
} from "@/types/security.types";
import { paginationHelper } from "@/utils/helpers";

export class SecurityService {
  // ── Audit Log ──────────────────────────────────────────────────────────

  public static async queryAuditLogs(
    query: AuditLogQuery
  ): Promise<PaginatedResponse<AuditLogEntry>> {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: Prisma.ActivityLogWhereInput = {};

    if (query.search) {
      where.OR = [
        { action: { contains: query.search, mode: "insensitive" } },
        { entity: { contains: query.search, mode: "insensitive" } },
        { admin: { name: { contains: query.search, mode: "insensitive" } } },
      ];
    }
    if (query.module) where.module = query.module;
    if (query.action) where.action = { contains: query.action, mode: "insensitive" };
    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    const { logs, total } = await SecurityRepository.findAuditLogs({ skip, take: limit, where });
    const { meta } = paginationHelper({ page, limit }, total);

    const data: AuditLogEntry[] = logs.map((log) => ({
      id: log.id,
      adminId: log.adminId,
      adminName: (log as any).admin?.name ?? null,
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

  public static async getAuditLogEntry(id: string): Promise<AuditLogEntry | null> {
    const log = await SecurityRepository.findAuditLogById(id);
    if (!log) return null;
    return {
      id: log.id,
      adminId: log.adminId,
      adminName: (log as any).admin?.name ?? null,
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

  public static async queryLoginHistory(
    query: LoginHistoryQuery
  ): Promise<PaginatedResponse<LoginHistoryEntry>> {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: Prisma.LoginHistoryWhereInput = {};

    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: "insensitive" } },
        { ipAddress: { contains: query.search } },
      ];
    }
    if (query.status) where.status = query.status;
    if (query.startDate || query.endDate) {
      where.loginAt = {};
      if (query.startDate) where.loginAt.gte = new Date(query.startDate);
      if (query.endDate) where.loginAt.lte = new Date(query.endDate);
    }

    const { logins, total } = await SecurityRepository.findLoginHistory({ skip, take: limit, where });
    const { meta } = paginationHelper({ page, limit }, total);

    return { data: logins, pagination: meta };
  }

  // ── Security Events ────────────────────────────────────────────────────

  public static async querySecurityEvents(
    query: SecurityEventQuery
  ): Promise<PaginatedResponse<SecurityEventEntry>> {
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    const where: Prisma.SecurityEventWhereInput = {};

    if (query.severity) where.severity = query.severity;
    if (query.type) where.type = { contains: query.type, mode: "insensitive" };
    if (query.resolved === "true") where.resolved = true;
    if (query.resolved === "false") where.resolved = false;
    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) where.createdAt.gte = new Date(query.startDate);
      if (query.endDate) where.createdAt.lte = new Date(query.endDate);
    }

    const { events, total } = await SecurityRepository.findSecurityEvents({ skip, take: limit, where });
    const { meta } = paginationHelper({ page, limit }, total);

    return { data: events, pagination: meta };
  }

  public static async resolveEvent(id: string, resolvedBy: string): Promise<SecurityEventEntry> {
    return SecurityRepository.resolveSecurityEvent(id, resolvedBy);
  }

  // ── Health Checks ──────────────────────────────────────────────────────

  public static async runHealthChecks(): Promise<HealthSummary> {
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
      SecurityRepository.createHealthCheck({
        service: "database",
        status: database.status,
        responseTime: database.responseTimeMs,
        errorMessage: database.details,
      }),
      SecurityRepository.createHealthCheck({
        service: "cloudinary",
        status: cloudinary.status,
        responseTime: cloudinary.responseTimeMs,
      }),
      SecurityRepository.createHealthCheck({
        service: "scheduler",
        status: scheduler.status,
        responseTime: scheduler.responseTimeMs,
      }),
    ]);

    return { database, cloudinary, scheduler, memory, cpu, disk };
  }

  // ── Security Dashboard ────────────────────────────────────────────────

  public static async getDashboard(): Promise<SecurityDashboard> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [stats, recentEvents, healthResults] = await Promise.all([
      SecurityRepository.getDashboardStats(startOfToday),
      SecurityRepository.findSecurityEvents({ skip: 0, take: 5, where: { resolved: false } }),
      SecurityService.runHealthChecks(),
    ]);

    const freemem = os.freemem();
    const totalmem = os.totalmem();
    const memoryUsed = totalmem - freemem;
    const memoryUsagePercent = Math.round((memoryUsed / totalmem) * 100);

    const cpus = os.cpus();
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

  public static async getRateLimitAnalytics(): Promise<RateLimitAnalytics> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const recentEvents = await SecurityRepository.findSecurityEvents({
      skip: 0,
      take: 100,
      where: { type: { contains: "RATE_LIMIT", mode: "insensitive" } },
    });

    const blockedIps = recentEvents.events.length;
    const requestsToday = recentEvents.events.filter(
      (e) => e.createdAt >= startOfToday
    ).length;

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

  private static async _checkDatabase(): Promise<ServiceCheck> {
    const start = Date.now();
    try {
      const { prisma } = await import("@/lib/prisma");
      await prisma.$queryRaw`SELECT 1`;
      const ms = Date.now() - start;
      return {
        status: ms < 500 ? "UP" : "DEGRADED",
        responseTimeMs: ms,
        lastChecked: new Date().toISOString(),
      };
    } catch (error) {
      return {
        status: "DOWN",
        responseTimeMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
        details: (error as Error).message,
      };
    }
  }

  private static async _checkCloudinary(): Promise<ServiceCheck> {
    const start = Date.now();
    try {
      if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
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
    } catch {
      return {
        status: "DOWN",
        responseTimeMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
      };
    }
  }

  private static async _checkScheduler(): Promise<ServiceCheck> {
    const start = Date.now();
    try {
      const { SchedulerService } = await import("@/services/scheduler.service");
      const running = SchedulerService.isRunning();
      return {
        status: running ? "UP" : "DEGRADED",
        responseTimeMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
        details: running ? undefined : "No active scheduled tasks",
      };
    } catch {
      return {
        status: "DOWN",
        responseTimeMs: Date.now() - start,
        lastChecked: new Date().toISOString(),
      };
    }
  }

  private static async _checkMemory(): Promise<ResourceCheck> {
    const freemem = os.freemem();
    const totalmem = os.totalmem();
    const usagePercent = Math.round(((totalmem - freemem) / totalmem) * 100);
    return {
      status: usagePercent < 80 ? "UP" : usagePercent < 95 ? "DEGRADED" : "DOWN",
      value: `${SecurityService._formatBytes(totalmem - freemem)} / ${SecurityService._formatBytes(totalmem)}`,
      usagePercent,
      lastChecked: new Date().toISOString(),
    };
  }

  private static async _checkCpu(): Promise<ResourceCheck> {
    const cpus = os.cpus();
    const totalIdle = cpus.reduce((acc, cpu) => acc + cpu.times.idle, 0);
    const totalTick = cpus.reduce(
      (acc, cpu) => acc + Object.values(cpu.times).reduce((a, b) => a + b, 0),
      0
    );
    const usagePercent = Math.round(((totalTick - totalIdle) / totalTick) * 100);
    return {
      status: usagePercent < 70 ? "UP" : usagePercent < 90 ? "DEGRADED" : "DOWN",
      value: `${usagePercent}%`,
      usagePercent,
      lastChecked: new Date().toISOString(),
    };
  }

  private static async _checkDisk(): Promise<ResourceCheck> {
    return {
      status: "UP",
      value: "N/A",
      usagePercent: 0,
      lastChecked: new Date().toISOString(),
    };
  }

  private static _formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }
}
