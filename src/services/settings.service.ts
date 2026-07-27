import { Request } from "express";
import { SystemSetting, SettingType } from "@prisma/client";
import { SettingsRepository } from "@/repositories/settings.repository";
import { SecurityRepository } from "@/repositories/security.repository";
import { SystemSettingResponse, UpdateSettingInput, SettingCategory } from "@/types/infrastructure.types";
import { NotFoundError, ValidationError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { DashboardService } from "@/services/dashboard.service";

const DEFAULT_SETTINGS: { key: string; value: string; type: SettingType; description: string; category: string }[] = [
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

export class SettingsService {
  public static async initializeDefaults(): Promise<void> {
    for (const setting of DEFAULT_SETTINGS) {
      await SettingsRepository.upsert(setting.key, setting);
    }
  }

  public static async getAllSettings(): Promise<{ categories: Record<string, SystemSettingResponse[]> }> {
    const all = await SettingsRepository.findAll();
    const categories: Record<string, SystemSettingResponse[]> = {};

    for (const setting of all) {
      if (!categories[setting.category]) {
        categories[setting.category] = [];
      }
      categories[setting.category].push(setting);
    }

    return { categories };
  }

  public static async getSetting(key: string): Promise<SystemSettingResponse> {
    const setting = await SettingsRepository.findByKey(key);
    if (!setting) {
      throw new NotFoundError(`Setting '${key}' not found`);
    }
    return setting;
  }

  public static async updateSetting(
    key: string,
    input: UpdateSettingInput,
    adminId: string,
    req: Request
  ): Promise<SystemSettingResponse> {
    const existing = await SettingsRepository.findByKey(key);
    if (!existing) {
      throw new NotFoundError(`Setting '${key}' not found`);
    }

    let parsedValue: any = input.value;
    if (existing.type === "BOOLEAN" && !["true", "false"].includes(input.value.toLowerCase())) {
      throw new ValidationError("Boolean settings must be 'true' or 'false'");
    }
    if (existing.type === "NUMBER" && isNaN(Number(input.value))) {
      throw new ValidationError("Number settings must be a valid number");
    }
    if (existing.type === "JSON") {
      try {
        parsedValue = JSON.parse(input.value);
      } catch {
        throw new ValidationError("JSON settings must be valid JSON");
      }
    }

    const updated = await SettingsRepository.updateValue(key, input.value);

    if (key === "maintenance_mode" || key === "feature_flags") {
      await DashboardService.invalidateCache();
    }

    if (key.startsWith("security_") || key === "maintenance_mode") {
      SecurityRepository.createSecurityEvent({
        type: "SETTING_CHANGED",
        severity: key === "maintenance_mode" ? "HIGH" : "MEDIUM",
        message: `Setting '${key}' was updated`,
        metadata: { key, oldValue: existing.value, newValue: input.value, updatedBy: adminId },
      }).catch(() => {});
    }

    await SettingsRepository.writeActivityLog({
      adminId,
      action: "SETTINGS_UPDATE",
      entity: "SystemSetting",
      entityId: updated.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { value: existing.value },
      newData: { value: updated.value },
    });

    return updated;
  }
}

