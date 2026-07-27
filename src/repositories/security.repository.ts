import prisma from "@/lib/prisma";
import {
  ActivityLog,
  LoginHistory,
  SecurityEvent,
  HealthCheck,
  LoginStatus,
  EventSeverity,
  Prisma,
} from "@prisma/client";

export class SecurityRepository {
  // ── Audit Log ──────────────────────────────────────────────────────────

  public static async findAuditLogs(params: {
    skip: number;
    take: number;
    where?: Prisma.ActivityLogWhereInput;
  }): Promise<{ logs: ActivityLog[]; total: number }> {
    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: { createdAt: "desc" },
        include: { admin: { select: { name: true } } },
      }),
      prisma.activityLog.count({ where: params.where }),
    ]);
    return { logs, total };
  }

  public static async findAuditLogById(id: string): Promise<ActivityLog | null> {
    return prisma.activityLog.findUnique({
      where: { id },
      include: { admin: { select: { name: true, email: true } } },
    });
  }

  // ── Login History ──────────────────────────────────────────────────────

  public static async createLoginHistory(data: {
    adminId?: string;
    email: string;
    status: LoginStatus;
    ipAddress: string;
    device?: string;
    browser?: string;
  }): Promise<LoginHistory> {
    return prisma.loginHistory.create({ data });
  }

  public static async findLoginHistory(params: {
    skip: number;
    take: number;
    where?: Prisma.LoginHistoryWhereInput;
  }): Promise<{ logins: LoginHistory[]; total: number }> {
    const [logins, total] = await Promise.all([
      prisma.loginHistory.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: { loginAt: "desc" },
      }),
      prisma.loginHistory.count({ where: params.where }),
    ]);
    return { logins, total };
  }

  public static async countLoginByStatus(
    status: LoginStatus,
    since?: Date
  ): Promise<number> {
    const where: Prisma.LoginHistoryWhereInput = { status };
    if (since) where.loginAt = { gte: since };
    return prisma.loginHistory.count({ where });
  }

  // ── Security Events ────────────────────────────────────────────────────

  public static async createSecurityEvent(data: {
    type: string;
    severity: EventSeverity;
    message: string;
    metadata?: any;
  }): Promise<SecurityEvent> {
    return prisma.securityEvent.create({ data });
  }

  public static async findSecurityEvents(params: {
    skip: number;
    take: number;
    where?: Prisma.SecurityEventWhereInput;
  }): Promise<{ events: SecurityEvent[]; total: number }> {
    const [events, total] = await Promise.all([
      prisma.securityEvent.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: { createdAt: "desc" },
      }),
      prisma.securityEvent.count({ where: params.where }),
    ]);
    return { events, total };
  }

  public static async findSecurityEventById(id: string): Promise<SecurityEvent | null> {
    return prisma.securityEvent.findUnique({ where: { id } });
  }

  public static async resolveSecurityEvent(
    id: string,
    resolvedBy: string
  ): Promise<SecurityEvent> {
    return prisma.securityEvent.update({
      where: { id },
      data: { resolved: true, resolvedAt: new Date(), resolvedBy },
    });
  }

  public static async countUnresolvedCritical(): Promise<number> {
    return prisma.securityEvent.count({
      where: { resolved: false, severity: "CRITICAL" },
    });
  }

  public static async countSecurityEvents(since?: Date): Promise<number> {
    const where: Prisma.SecurityEventWhereInput = {};
    if (since) where.createdAt = { gte: since };
    return prisma.securityEvent.count({ where });
  }

  // ── Health Checks ─────────────────────────────────────────────────────

  public static async createHealthCheck(data: {
    service: string;
    status: "UP" | "DEGRADED" | "DOWN";
    responseTime: number;
    errorMessage?: string;
    metadata?: any;
  }): Promise<HealthCheck> {
    return prisma.healthCheck.create({ data });
  }

  public static async findLatestHealthChecks(): Promise<HealthCheck[]> {
    const services = await prisma.healthCheck.findMany({
      distinct: ["service"],
      orderBy: { checkedAt: "desc" },
      take: 10,
    });
    const results: HealthCheck[] = [];
    for (const s of services) {
      const latest = await prisma.healthCheck.findFirst({
        where: { service: s.service },
        orderBy: { checkedAt: "desc" },
      });
      if (latest) results.push(latest);
    }
    return results;
  }

  // ── Dashboard Aggregates ──────────────────────────────────────────────

  public static async getDashboardStats(since: Date) {
    const [failedLoginsToday, failedLoginsTotal, loginsToday, criticalUnresolved, criticalTotal] =
      await Promise.all([
        prisma.loginHistory.count({
          where: { status: "FAILED", loginAt: { gte: since } },
        }),
        prisma.loginHistory.count({ where: { status: "FAILED" } }),
        prisma.loginHistory.count({
          where: { status: "SUCCESS", loginAt: { gte: since } },
        }),
        prisma.securityEvent.count({ where: { resolved: false, severity: "CRITICAL" } }),
        prisma.securityEvent.count({ where: { severity: "CRITICAL" } }),
      ]);

    return { failedLoginsToday, failedLoginsTotal, loginsToday, criticalUnresolved, criticalTotal };
  }

  // ── Activity Log ──────────────────────────────────────────────────────

  public static async writeActivityLog(data: {
    adminId?: string;
    action: string;
    entity: string;
    entityId?: string;
    module?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    oldData?: any;
    newData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
