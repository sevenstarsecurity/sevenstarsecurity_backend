import { Request } from "express";
import { SystemSettingResponse, UpdateSettingInput } from "../types/infrastructure.types";
export declare class SettingsService {
    static initializeDefaults(): Promise<void>;
    static getAllSettings(): Promise<{
        categories: Record<string, SystemSettingResponse[]>;
    }>;
    static getSetting(key: string): Promise<SystemSettingResponse>;
    static updateSetting(key: string, input: UpdateSettingInput, adminId: string, req: Request): Promise<SystemSettingResponse>;
}
//# sourceMappingURL=settings.service.d.ts.map