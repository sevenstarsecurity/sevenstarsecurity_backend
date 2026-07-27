import prisma from "@/lib/prisma";
import { SystemSetting, SettingType } from "@prisma/client";

export interface UpsertSettingData {
  key: string;
  value: string;
  type: SettingType;
  description?: string;
  category?: string;
}

export class SettingsRepository {
  public static async findAll(): Promise<SystemSetting[]> {
    return prisma.systemSetting.findMany({
      orderBy: [{ category: "asc" }, { key: "asc" }],
    });
  }

  public static async findByKey(key: string): Promise<SystemSetting | null> {
    return prisma.systemSetting.findUnique({ where: { key } });
  }

  public static async findByCategory(category: string): Promise<SystemSetting[]> {
    return prisma.systemSetting.findMany({
      where: { category },
      orderBy: { key: "asc" },
    });
  }

  public static async upsert(key: string, data: UpsertSettingData): Promise<SystemSetting> {
    return prisma.systemSetting.upsert({
      where: { key },
      create: {
        key: data.key,
        value: data.value,
        type: data.type,
        description: data.description ?? null,
        category: data.category ?? "general",
      },
      update: {
        value: data.value,
        type: data.type,
        description: data.description ?? null,
        category: data.category ?? "general",
      },
    });
  }

  public static async updateValue(key: string, value: string): Promise<SystemSetting> {
    return prisma.systemSetting.update({
      where: { key },
      data: { value },
    });
  }

  public static async getBoolean(key: string): Promise<boolean | null> {
    const setting = await this.findByKey(key);
    if (!setting) return null;
    return setting.value === "true";
  }

  public static async getJson<T = Record<string, boolean>>(key: string): Promise<T | null> {
    const setting = await this.findByKey(key);
    if (!setting) return null;
    try {
      return JSON.parse(setting.value) as T;
    } catch {
      return null;
    }
  }

  public static async writeActivityLog(data: {
    adminId?: string;
    action: string;
    entity: string;
    entityId?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    oldData?: any;
    newData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
