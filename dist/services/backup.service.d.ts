import { Request } from "express";
import { BackupJobResponse, BackupScheduleInput, BackupScheduleResponse } from "../types/infrastructure.types";
export declare class BackupService {
    static getBackupHistory(limit?: number): Promise<{
        jobs: BackupJobResponse[];
        total: number;
    }>;
    static getBackupJob(id: string): Promise<BackupJobResponse>;
    static triggerManualBackup(adminId: string, req: Request): Promise<BackupJobResponse>;
    static executeScheduledBackup(): Promise<void>;
    static createOrUpdateSchedule(input: BackupScheduleInput, adminId: string, req: Request): Promise<BackupScheduleResponse>;
    static getSchedule(): Promise<BackupScheduleResponse | null>;
    static updateScheduleStatus(isEnabled: boolean, adminId: string, req: Request): Promise<BackupScheduleResponse>;
    static deleteBackupJob(id: string, adminId: string, req: Request): Promise<void>;
}
//# sourceMappingURL=backup.service.d.ts.map