"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsService = void 0;
const settings_repository_1 = require("../repositories/settings.repository");
const security_repository_1 = require("../repositories/security.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const dashboard_service_1 = require("../services/dashboard.service");
const DEFAULT_SETTINGS = [
    { key: "maintenance_mode", value: "false", type: "BOOLEAN", description: "Enable maintenance mode for public APIs", category: "maintenance" },
    { key: "maintenance_message", value: "", type: "STRING", description: "Message displayed during maintenance", category: "maintenance" },
    { key: "feature_flags", value: JSON.stringify({
            newsletter: true, gallery: true, branches: true,
            leadership: true, executive: true, vigilance: true,
            socialMedia: true, contact: true,
        }), type: "JSON", description: "Feature toggles for all modules", category: "general" },
    { key: "site_title", value: "Seven Star Security", type: "STRING", description: "Site title for SEO", category: "seo" },
    { key: "site_description", value: "Enterprise Security Services", type: "STRING", description: "Site meta description", category: "seo" },
    { key: "company_name", value: "Seven Star Security", type: "STRING", description: "Company legal name", category: "company" },
    { key: "company_email", value: "info@sevenstarsecurity.com", type: "STRING", description: "Primary company email", category: "company" },
    { key: "company_phone", value: "", type: "STRING", description: "Primary company phone", category: "company" },
    { key: "backup_retention_days", value: "7", type: "NUMBER", description: "Number of days to retain backups", category: "backup" },
    { key: "max_upload_size_mb", value: "5", type: "NUMBER", description: "Maximum file upload size in MB", category: "storage" },
];
class SettingsService {
    static async initializeDefaults() {
        for (const setting of DEFAULT_SETTINGS) {
            await settings_repository_1.SettingsRepository.upsert(setting.key, setting);
        }
    }
    static async getAllSettings() {
        const all = await settings_repository_1.SettingsRepository.findAll();
        const categories = {};
        for (const setting of all) {
            if (!categories[setting.category]) {
                categories[setting.category] = [];
            }
            categories[setting.category].push(setting);
        }
        return { categories };
    }
    static async getSetting(key) {
        const setting = await settings_repository_1.SettingsRepository.findByKey(key);
        if (!setting) {
            throw new errors_1.NotFoundError(`Setting '${key}' not found`);
        }
        return setting;
    }
    static async updateSetting(key, input, adminId, req) {
        const existing = await settings_repository_1.SettingsRepository.findByKey(key);
        if (!existing) {
            throw new errors_1.NotFoundError(`Setting '${key}' not found`);
        }
        let parsedValue = input.value;
        if (existing.type === "BOOLEAN" && !["true", "false"].includes(input.value.toLowerCase())) {
            throw new errors_1.ValidationError("Boolean settings must be 'true' or 'false'");
        }
        if (existing.type === "NUMBER" && isNaN(Number(input.value))) {
            throw new errors_1.ValidationError("Number settings must be a valid number");
        }
        if (existing.type === "JSON") {
            try {
                parsedValue = JSON.parse(input.value);
            }
            catch {
                throw new errors_1.ValidationError("JSON settings must be valid JSON");
            }
        }
        const updated = await settings_repository_1.SettingsRepository.updateValue(key, input.value);
        if (key === "maintenance_mode" || key === "feature_flags") {
            await dashboard_service_1.DashboardService.invalidateCache();
        }
        if (key.startsWith("security_") || key === "maintenance_mode") {
            security_repository_1.SecurityRepository.createSecurityEvent({
                type: "SETTING_CHANGED",
                severity: key === "maintenance_mode" ? "HIGH" : "MEDIUM",
                message: `Setting '${key}' was updated`,
                metadata: { key, oldValue: existing.value, newValue: input.value, updatedBy: adminId },
            }).catch(() => { });
        }
        await settings_repository_1.SettingsRepository.writeActivityLog({
            adminId,
            action: "SETTINGS_UPDATE",
            entity: "SystemSetting",
            entityId: updated.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { value: existing.value },
            newData: { value: updated.value },
        });
        return updated;
    }
}
exports.SettingsService = SettingsService;
//# sourceMappingURL=settings.service.js.map