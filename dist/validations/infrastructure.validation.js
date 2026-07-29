"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFeatureFlagsSchema = exports.featureFlagValueSchema = exports.updateMaintenanceSchema = exports.updateBackupStatusSchema = exports.backupScheduleSchema = exports.updateSettingSchema = void 0;
const v4_1 = require("zod/v4");
const client_1 = require("@prisma/client");
// ── Settings ────────────────────────────────────────────────────────────────
exports.updateSettingSchema = v4_1.z.object({
    value: v4_1.z.string().min(1, "Value is required"),
});
// ── Backup ──────────────────────────────────────────────────────────────────
exports.backupScheduleSchema = v4_1.z.object({
    frequency: v4_1.z.enum(["HOURLY", "DAILY", "WEEKLY", "MONTHLY"]),
    destination: v4_1.z.nativeEnum(client_1.BackupDestination).optional(),
    retentionCount: v4_1.z.number().int().min(1).max(365).optional(),
});
exports.updateBackupStatusSchema = v4_1.z.object({
    isEnabled: v4_1.z.boolean(),
});
// ── Maintenance ────────────────────────────────────────────────────────────
exports.updateMaintenanceSchema = v4_1.z.object({
    enabled: v4_1.z.boolean(),
    message: v4_1.z.string().max(500).optional(),
});
// ── Feature Flags ──────────────────────────────────────────────────────────
exports.featureFlagValueSchema = v4_1.z.boolean();
exports.updateFeatureFlagsSchema = v4_1.z.record(v4_1.z.string(), exports.featureFlagValueSchema);
//# sourceMappingURL=infrastructure.validation.js.map