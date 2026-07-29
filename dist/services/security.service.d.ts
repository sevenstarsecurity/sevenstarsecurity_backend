import { AuditLogQuery, AuditLogEntry, PaginatedResponse, LoginHistoryQuery, LoginHistoryEntry, SecurityEventQuery, SecurityEventEntry, HealthSummary, SecurityDashboard, RateLimitAnalytics } from "../types/security.types";
export declare class SecurityService {
    static queryAuditLogs(query: AuditLogQuery): Promise<PaginatedResponse<AuditLogEntry>>;
    static getAuditLogEntry(id: string): Promise<AuditLogEntry | null>;
    static queryLoginHistory(query: LoginHistoryQuery): Promise<PaginatedResponse<LoginHistoryEntry>>;
    static querySecurityEvents(query: SecurityEventQuery): Promise<PaginatedResponse<SecurityEventEntry>>;
    static resolveEvent(id: string, resolvedBy: string): Promise<SecurityEventEntry>;
    static runHealthChecks(): Promise<HealthSummary>;
    static getDashboard(): Promise<SecurityDashboard>;
    static getRateLimitAnalytics(): Promise<RateLimitAnalytics>;
    private static _checkDatabase;
    private static _checkCloudinary;
    private static _checkScheduler;
    private static _checkMemory;
    private static _checkCpu;
    private static _checkDisk;
    private static _formatBytes;
}
//# sourceMappingURL=security.service.d.ts.map