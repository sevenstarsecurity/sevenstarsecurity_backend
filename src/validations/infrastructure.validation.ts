import { z } from "zod/v4";
import { BackupFrequency, BackupDestination } from "@prisma/client";

// ── Settings ────────────────────────────────────────────────────────────────

export const updateSettingSchema = z.object({
  value: z.string().min(1, "Value is required"),
});

// ── Backup ──────────────────────────────────────────────────────────────────

export const backupScheduleSchema = z.object({
  frequency: z.enum(["HOURLY", "DAILY", "WEEKLY", "MONTHLY"]),
  destination: z.nativeEnum(BackupDestination).optional(),
  retentionCount: z.number().int().min(1).max(365).optional(),
});

export const updateBackupStatusSchema = z.object({
  isEnabled: z.boolean(),
});

// ── Maintenance ────────────────────────────────────────────────────────────

export const updateMaintenanceSchema = z.object({
  enabled: z.boolean(),
  message: z.string().max(500).optional(),
});

// ── Feature Flags ──────────────────────────────────────────────────────────

export const featureFlagValueSchema = z.boolean();

export const updateFeatureFlagsSchema = z.record(z.string(), featureFlagValueSchema);
