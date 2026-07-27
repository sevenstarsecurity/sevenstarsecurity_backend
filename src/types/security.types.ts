import { EventSeverity, LoginStatus, ServiceStatus } from "@prisma/client";

// ── Audit Log ───────────────────────────────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  adminId: string | null;
  adminName: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  module: string;
  ipAddress: string;
  requestMethod: string;
  requestUrl: string;
  oldData: unknown | null;
  newData: unknown | null;
  createdAt: Date;
}

export interface AuditLogQuery {
  page?: number;
  limit?: number;
  search?: string;
  module?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
}

// ── Login History ─────────────────────────────────────────────────────────

export interface LoginHistoryEntry {
  id: string;
  adminId: string | null;
  email: string;
  status: LoginStatus;
  ipAddress: string;
  device: string;
  browser: string;
  country: string;
  city: string;
  loginAt: Date;
}

export interface LoginHistoryQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: LoginStatus;
  startDate?: string;
  endDate?: string;
}

// ── Security Event ─────────────────────────────────────────────────────────

export interface SecurityEventEntry {
  id: string;
  type: string;
  severity: EventSeverity;
  message: string;
  metadata: unknown | null;
  resolved: boolean;
  resolvedAt: Date | null;
  resolvedBy: string | null;
  createdAt: Date;
}

export interface SecurityEventQuery {
  page?: number;
  limit?: number;
  severity?: EventSeverity;
  resolved?: string;
  type?: string;
  startDate?: string;
  endDate?: string;
}

// ── Health Check ───────────────────────────────────────────────────────────

export interface HealthCheckResult {
  id: string;
  service: string;
  status: ServiceStatus;
  responseTime: number;
  errorMessage: string | null;
  checkedAt: Date;
}

export interface HealthSummary {
  database: ServiceCheck;
  cloudinary: ServiceCheck;
  scheduler: ServiceCheck;
  memory: ResourceCheck;
  cpu: ResourceCheck;
  disk: ResourceCheck;
}

export interface ServiceCheck {
  status: ServiceStatus;
  responseTimeMs: number;
  lastChecked: string;
  details?: string;
}

export interface ResourceCheck {
  status: ServiceStatus;
  value: string;
  usagePercent: number;
  lastChecked: string;
}

// ── Security Dashboard ────────────────────────────────────────────────────

export interface SecurityDashboard {
  failedLogins: {
    today: number;
    total: number;
  };
  todaysLogins: number;
  activeSessions: number;
  criticalEvents: {
    unresolved: number;
    total: number;
  };
  database: { status: ServiceStatus; latencyMs: number | null };
  cloudinary: { configured: boolean };
  memory: { usagePercent: number; used: string; total: string };
  cpu: { usagePercent: number };
  disk: { usagePercent: number; free: string; total: string };
  recentEvents: SecurityEventEntry[];
}

// ── Rate Limit Analytics ──────────────────────────────────────────────────

export interface RateLimitAnalytics {
  blockedIps: number;
  requestsToday: number;
  topIps: { ip: string; count: number }[];
  lastBlocked: { ip: string; timestamp: string } | null;
}

// ── Pagination ────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}
