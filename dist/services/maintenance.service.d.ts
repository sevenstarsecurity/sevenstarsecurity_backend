import { Request } from "express";
import { MaintenanceStatus, UpdateMaintenanceInput, FeatureFlags, UpdateFeatureFlagsInput } from "../types/infrastructure.types";
export declare class MaintenanceService {
    static getMaintenanceStatus(): Promise<MaintenanceStatus>;
    static updateMaintenance(input: UpdateMaintenanceInput, adminId: string, req: Request): Promise<MaintenanceStatus>;
    static getFeatureFlags(): Promise<FeatureFlags>;
    static updateFeatureFlags(input: UpdateFeatureFlagsInput, adminId: string, req: Request): Promise<FeatureFlags>;
}
//# sourceMappingURL=maintenance.service.d.ts.map