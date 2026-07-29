import { ActivityLog, LoginHistory, SecurityEvent, HealthCheck, LoginStatus, EventSeverity, Prisma } from "@prisma/client";
export declare class SecurityRepository {
    static findAuditLogs(params: {
        skip: number;
        take: number;
        where?: Prisma.ActivityLogWhereInput;
    }): Promise<{
        logs: ActivityLog[];
        total: number;
    }>;
    static findAuditLogById(id: string): Promise<ActivityLog | null>;
    static createLoginHistory(data: {
        adminId?: string;
        email: string;
        status: LoginStatus;
        ipAddress: string;
        device?: string;
        browser?: string;
    }): Promise<LoginHistory>;
    static findLoginHistory(params: {
        skip: number;
        take: number;
        where?: Prisma.LoginHistoryWhereInput;
    }): Promise<{
        logins: LoginHistory[];
        total: number;
    }>;
    static countLoginByStatus(status: LoginStatus, since?: Date): Promise<number>;
    static createSecurityEvent(data: {
        type: string;
        severity: EventSeverity;
        message: string;
        metadata?: any;
    }): Promise<SecurityEvent>;
    static findSecurityEvents(params: {
        skip: number;
        take: number;
        where?: Prisma.SecurityEventWhereInput;
    }): Promise<{
        events: SecurityEvent[];
        total: number;
    }>;
    static findSecurityEventById(id: string): Promise<SecurityEvent | null>;
    static resolveSecurityEvent(id: string, resolvedBy: string): Promise<SecurityEvent>;
    static countUnresolvedCritical(): Promise<number>;
    static countSecurityEvents(since?: Date): Promise<number>;
    static createHealthCheck(data: {
        service: string;
        status: "UP" | "DEGRADED" | "DOWN";
        responseTime: number;
        errorMessage?: string;
        metadata?: any;
    }): Promise<HealthCheck>;
    static findLatestHealthChecks(): Promise<HealthCheck[]>;
    static getDashboardStats(since: Date): Promise<{
        failedLoginsToday: number;
        failedLoginsTotal: number;
        loginsToday: number;
        criticalUnresolved: number;
        criticalTotal: number;
    }>;
    static writeActivityLog(data: {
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
    }): Promise<void>;
}
//# sourceMappingURL=security.repository.d.ts.map