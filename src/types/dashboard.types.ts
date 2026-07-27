// ─────────────────────────────────────────────────────────────────────────────
// Dashboard Types — Seven Star Security
// All response shapes are strictly typed and future-expandable.
// ─────────────────────────────────────────────────────────────────────────────

// ── Overview ──────────────────────────────────────────────────────────────────

export interface DashboardOverview {
  clients: {
    total: number;
    active: number;
    inactive: number;
  };
  leadership: {
    totalLeaders: number;
    activeLeaders: number;
    totalExecutives: number;
    activeExecutives: number;
  };
  branches: {
    total: number;
    active: number;
    inactive: number;
    totalStaff: number;
    activeStaff: number;
  };
  gallery: {
    totalImages: number;
    totalVideos: number;
  };
  vigilance: {
    totalImages: number;
    activeImages: number;
  };
  newsletter: {
    totalSubscribers: number;
    activeSubscribers: number;
    unsubscribed: number;
    todaySubscribers: number;
  };
  contact: {
    totalSubmissions: number;
    newSubmissions: number;
    readSubmissions: number;
    archivedSubmissions: number;
  };
  social: {
    totalPlatforms: number;
    activePlatforms: number;
  };
}

// ── Charts ────────────────────────────────────────────────────────────────────

export interface MonthlyDataPoint {
  /** ISO month string, e.g. "2025-01" */
  month: string;
  /** Human-readable label, e.g. "Jan 2025" */
  label: string;
  count: number;
}

export interface DailyDataPoint {
  /** ISO date string, e.g. "2025-01-15" */
  date: string;
  count: number;
}

export interface DashboardCharts {
  /** Contact submissions per month — last 12 months */
  contactsPerMonth: MonthlyDataPoint[];
  /** Newsletter sign-ups per month — last 12 months */
  subscribersPerMonth: MonthlyDataPoint[];
  /** Gallery image uploads per month — last 12 months */
  galleryUploadsPerMonth: MonthlyDataPoint[];
  /** Admin activity log entries per day — last 30 days */
  activityPerDay: DailyDataPoint[];
}

// ── Recent Activity ───────────────────────────────────────────────────────────

export interface RecentActivityEntry {
  id: string;
  adminId: string | null;
  adminName: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  ipAddress: string;
  requestMethod: string;
  createdAt: Date;
}

export interface DashboardRecentActivity {
  logs: RecentActivityEntry[];
  totalToday: number;
  totalThisWeek: number;
}

// ── System Health ─────────────────────────────────────────────────────────────

export type ServiceStatus = "operational" | "degraded" | "down" | "unknown";

export interface DashboardSystemHealth {
  database: {
    status: ServiceStatus;
    latencyMs: number | null;
  };
  cloudinary: {
    status: ServiceStatus;
    cloudName: string;
  };
  server: {
    /** Node.js process uptime in seconds */
    uptimeSeconds: number;
    /** Formatted human-readable uptime string */
    uptimeFormatted: string;
    nodeVersion: string;
    environment: string;
  };
  application: {
    version: string;
    name: string;
  };
}

// ── Quick Actions ─────────────────────────────────────────────────────────────

export interface DashboardQuickActions {
  /** Unread contact submissions requiring admin attention */
  pendingContacts: number;
  /** Clients with isActive = false */
  inactiveClients: number;
  /** Branches with isActive = false */
  inactiveBranches: number;
  /** Social media platforms with isActive = false */
  inactiveSocialLinks: number;
  /** Newsletter export availability flag */
  newsletterExportAvailable: boolean;
  /** Total active subscribers count for export badge */
  activeSubscribersForExport: number;
  /** Whether a backup config exists and is enabled */
  backupEnabled: boolean;
  /** Timestamp of last backup run, or null if never run */
  lastBackupAt: Date | null;
}

// ── Storage ───────────────────────────────────────────────────────────────────

export interface CloudinaryStorageInfo {
  /** Total images stored in Cloudinary (from our usage tracking) */
  totalImages: number;
  /** Cloudinary usage API is async — will be null if ping fails */
  usedBytes: number | null;
  usedFormatted: string | null;
  cloudName: string;
}

export interface DashboardStorage {
  cloudinary: CloudinaryStorageInfo;
}

// ── Full Dashboard Response ───────────────────────────────────────────────────

export interface DashboardData {
  overview: DashboardOverview;
  charts: DashboardCharts;
  recentActivity: DashboardRecentActivity;
  systemHealth: DashboardSystemHealth;
  quickActions: DashboardQuickActions;
  storage: DashboardStorage;
  /** ISO timestamp of when this payload was generated */
  generatedAt: string;
  /** Whether this response was served from in-memory cache */
  cached: boolean;
}

// ── Cache Interface (Redis-ready) ─────────────────────────────────────────────

/**
 * ICacheProvider — plug in Redis (ioredis / @upstash/redis) without changing
 * DashboardService. The in-process MemoryCache implements this same contract.
 */
export interface ICacheProvider {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  flush(): Promise<void>;
}
