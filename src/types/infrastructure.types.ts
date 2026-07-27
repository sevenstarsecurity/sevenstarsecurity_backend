import { BackupType, BackupFrequency, BackupDestination, BackupStatus, SettingType } from "@prisma/client";

// ── Settings ────────────────────────────────────────────────────────────────

export interface SystemSettingResponse {
  id: string;
  key: string;
  value: string;
  type: SettingType;
  description: string | null;
  category: string;
  updatedAt: Date;
}

export interface UpdateSettingInput {
  value: string;
}

// ── Backup ──────────────────────────────────────────────────────────────────

export interface BackupJobResponse {
  id: string;
  type: BackupType;
  status: BackupStatus;
  frequency: BackupFrequency | null;
  destination: BackupDestination;
  fileUrl: string | null;
  backupPath: string | null;
  sizeBytes: bigint | null;
  errorMessage: string | null;
  startedAt: Date;
  finishedAt: Date | null;
}

export interface BackupScheduleInput {
  frequency: BackupFrequency;
  destination?: BackupDestination;
  retentionCount?: number;
}

export interface BackupScheduleResponse {
  id: string;
  isEnabled: boolean;
  frequency: BackupFrequency;
  destination: BackupDestination;
  retentionCount: number;
  lastRunAt: Date | null;
  nextRunAt: Date | null;
}

// ── Maintenance ────────────────────────────────────────────────────────────

export interface MaintenanceStatus {
  enabled: boolean;
  message: string | null;
  updatedAt: Date | null;
  updatedBy: string | null;
}

export interface UpdateMaintenanceInput {
  enabled: boolean;
  message?: string;
}

// ── Feature Flags ──────────────────────────────────────────────────────────

export interface FeatureFlags {
  newsletter: boolean;
  gallery: boolean;
  branches: boolean;
  leadership: boolean;
  executive: boolean;
  vigilance: boolean;
  socialMedia: boolean;
  contact: boolean;
  [key: string]: boolean;
}

export interface UpdateFeatureFlagsInput {
  [key: string]: boolean;
}

// ── System Information ─────────────────────────────────────────────────────

export interface SystemInformation {
  nodeVersion: string;
  environment: string;
  applicationVersion: string;
  applicationName: string;
  serverTime: string;
  serverUptime: number;
  database: {
    status: "connected" | "disconnected";
    latencyMs: number | null;
  };
  cloudinary: {
    configured: boolean;
    cloudName: string;
  };
}

// ── Setting Category ───────────────────────────────────────────────────────

export type SettingCategory =
  | "general"
  | "seo"
  | "security"
  | "maintenance"
  | "backup"
  | "storage"
  | "company"
  | "smtp"
  | "api_keys";
