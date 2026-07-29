"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaintenanceService = void 0;
const settings_repository_1 = require("../repositories/settings.repository");
const security_repository_1 = require("../repositories/security.repository");
const security_utils_1 = require("../helpers/security-utils");
const dashboard_service_1 = require("./dashboard.service");
class MaintenanceService {
    static async getMaintenanceStatus() {
        const [enabledSetting, messageSetting] = await Promise.all([
            settings_repository_1.SettingsRepository.findByKey("maintenance_mode"),
            settings_repository_1.SettingsRepository.findByKey("maintenance_message"),
        ]);
        return {
            enabled: enabledSetting?.value === "true",
            message: messageSetting?.value ?? null,
            updatedAt: enabledSetting?.updatedAt ?? null,
            updatedBy: null,
        };
    }
    static async updateMaintenance(input, adminId, req) {
        const [beforeEnabled] = await Promise.all([
            settings_repository_1.SettingsRepository.findByKey("maintenance_mode"),
        ]);
        await settings_repository_1.SettingsRepository.upsert("maintenance_mode", {
            key: "maintenance_mode",
            value: String(input.enabled),
            type: "BOOLEAN",
            description: "Enable maintenance mode for public APIs",
            category: "maintenance",
        });
        if (input.message !== undefined) {
            await settings_repository_1.SettingsRepository.upsert("maintenance_message", {
                key: "maintenance_message",
                value: input.message,
                type: "STRING",
                description: "Message displayed during maintenance",
                category: "maintenance",
            });
        }
        await dashboard_service_1.DashboardService.invalidateCache();
        if (input.enabled) {
            security_repository_1.SecurityRepository.createSecurityEvent({
                type: "MAINTENANCE_ENABLED",
                severity: "HIGH",
                message: input.message
                    ? `Maintenance mode enabled: ${input.message}`
                    : "Maintenance mode enabled",
                metadata: { message: input.message, enabledBy: adminId },
            }).catch(() => { });
        }
        await settings_repository_1.SettingsRepository.writeActivityLog({
            adminId,
            action: input.enabled ? "MAINTENANCE_ENABLED" : "MAINTENANCE_DISABLED",
            entity: "SystemSetting",
            entityId: "maintenance_mode",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { enabled: beforeEnabled?.value === "true" },
            newData: { enabled: input.enabled },
        });
        return this.getMaintenanceStatus();
    }
    static async getFeatureFlags() {
        const setting = await settings_repository_1.SettingsRepository.findByKey("feature_flags");
        if (!setting) {
            return {
                newsletter: true, gallery: true, branches: true,
                leadership: true, executive: true, vigilance: true,
                socialMedia: true, contact: true,
            };
        }
        try {
            return JSON.parse(setting.value);
        }
        catch {
            return {
                newsletter: true, gallery: true, branches: true,
                leadership: true, executive: true, vigilance: true,
                socialMedia: true, contact: true,
            };
        }
    }
    static async updateFeatureFlags(input, adminId, req) {
        const currentFlags = await this.getFeatureFlags();
        const merged = { ...currentFlags, ...input };
        await settings_repository_1.SettingsRepository.upsert("feature_flags", {
            key: "feature_flags",
            value: JSON.stringify(merged),
            type: "JSON",
            description: "Feature toggles for all modules",
            category: "general",
        });
        await dashboard_service_1.DashboardService.invalidateCache();
        await settings_repository_1.SettingsRepository.writeActivityLog({
            adminId,
            action: "FEATURE_FLAGS_UPDATED",
            entity: "SystemSetting",
            entityId: "feature_flags",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: currentFlags,
            newData: merged,
        });
        return merged;
    }
}
exports.MaintenanceService = MaintenanceService;
//# sourceMappingURL=maintenance.service.js.map