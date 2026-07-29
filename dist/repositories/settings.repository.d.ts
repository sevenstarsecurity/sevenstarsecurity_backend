import { SystemSetting, SettingType } from "@prisma/client";
export interface UpsertSettingData {
    key: string;
    value: string;
    type: SettingType;
    description?: string;
    category?: string;
}
export declare class SettingsRepository {
    static findAll(): Promise<SystemSetting[]>;
    static findByKey(key: string): Promise<SystemSetting | null>;
    static findByCategory(category: string): Promise<SystemSetting[]>;
    static upsert(key: string, data: UpsertSettingData): Promise<SystemSetting>;
    static updateValue(key: string, value: string): Promise<SystemSetting>;
    static getBoolean(key: string): Promise<boolean | null>;
    static getJson<T = Record<string, boolean>>(key: string): Promise<T | null>;
    static writeActivityLog(data: {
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
    }): Promise<void>;
}
//# sourceMappingURL=settings.repository.d.ts.map