import { Request } from "express";
import { SettingsRepository } from "@/repositories/settings.repository";
import { SecurityRepository } from "@/repositories/security.repository";
import { MaintenanceStatus, UpdateMaintenanceInput, FeatureFlags, UpdateFeatureFlagsInput } from "@/types/infrastructure.types";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { DashboardService } from "./dashboard.service";

export class MaintenanceService {
  public static async getMaintenanceStatus(): Promise<MaintenanceStatus> {
    const [enabledSetting, messageSetting] = await Promise.all([
      SettingsRepository.findByKey("maintenance_mode"),
      SettingsRepository.findByKey("maintenance_message"),
    ]);

    return {
      enabled: enabledSetting?.value === "true",
      message: messageSetting?.value ?? null,
      updatedAt: enabledSetting?.updatedAt ?? null,
      updatedBy: null,
    };
  }

  public static async updateMaintenance(
    input: UpdateMaintenanceInput,
    adminId: string,
    req: Request
  ): Promise<MaintenanceStatus> {
    const [beforeEnabled] = await Promise.all([
      SettingsRepository.findByKey("maintenance_mode"),
    ]);

    await SettingsRepository.upsert("maintenance_mode", {
      key: "maintenance_mode",
      value: String(input.enabled),
      type: "BOOLEAN",
      description: "Enable maintenance mode for public APIs",
      category: "maintenance",
    });

    if (input.message !== undefined) {
      await SettingsRepository.upsert("maintenance_message", {
        key: "maintenance_message",
        value: input.message,
        type: "STRING",
        description: "Message displayed during maintenance",
        category: "maintenance",
      });
    }

    await DashboardService.invalidateCache();

    if (input.enabled) {
      SecurityRepository.createSecurityEvent({
        type: "MAINTENANCE_ENABLED",
        severity: "HIGH",
        message: input.message
          ? `Maintenance mode enabled: ${input.message}`
          : "Maintenance mode enabled",
        metadata: { message: input.message, enabledBy: adminId },
      }).catch(() => {});
    }

    await SettingsRepository.writeActivityLog({
      adminId,
      action: input.enabled ? "MAINTENANCE_ENABLED" : "MAINTENANCE_DISABLED",
      entity: "SystemSetting",
      entityId: "maintenance_mode",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { enabled: beforeEnabled?.value === "true" },
      newData: { enabled: input.enabled },
    });

    return this.getMaintenanceStatus();
  }

  public static async getFeatureFlags(): Promise<FeatureFlags> {
    const setting = await SettingsRepository.findByKey("feature_flags");
    if (!setting) {
      return {
        newsletter: true, gallery: true, branches: true,
        leadership: true, executive: true, vigilance: true,
        socialMedia: true, contact: true,
      };
    }
    try {
      return JSON.parse(setting.value) as FeatureFlags;
    } catch {
      return {
        newsletter: true, gallery: true, branches: true,
        leadership: true, executive: true, vigilance: true,
        socialMedia: true, contact: true,
      };
    }
  }

  public static async updateFeatureFlags(
    input: UpdateFeatureFlagsInput,
    adminId: string,
    req: Request
  ): Promise<FeatureFlags> {
    const currentFlags = await this.getFeatureFlags();
    const merged = { ...currentFlags, ...input };

    await SettingsRepository.upsert("feature_flags", {
      key: "feature_flags",
      value: JSON.stringify(merged),
      type: "JSON",
      description: "Feature toggles for all modules",
      category: "general",
    });

    await DashboardService.invalidateCache();

    await SettingsRepository.writeActivityLog({
      adminId,
      action: "FEATURE_FLAGS_UPDATED",
      entity: "SystemSetting",
      entityId: "feature_flags",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: currentFlags,
      newData: merged,
    });

    return merged;
  }
}

