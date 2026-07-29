import { BackupLog, BackupConfig, BackupStatus, BackupFrequency, BackupDestination, BackupType } from "@prisma/client";
export declare class BackupRepository {
    static findConfig(): Promise<BackupConfig | null>;
    static upsertSchedule(data: {
        frequency: BackupFrequency;
        destination?: BackupDestination;
        retentionCount?: number;
    }): Promise<BackupConfig>;
    static updateScheduleStatus(isEnabled: boolean): Promise<BackupConfig>;
    static updateScheduleTimestamps(lastRunAt: Date, nextRunAt: Date | null): Promise<BackupConfig>;
    static findAllJobs(limit?: number): Promise<BackupLog[]>;
    static findJobById(id: string): Promise<BackupLog | null>;
    static createJob(data: {
        type: BackupType;
        frequency?: BackupFrequency;
        destination?: BackupDestination;
    }): Promise<BackupLog>;
    static updateJobStatus(id: string, status: BackupStatus, data?: {
        fileUrl?: string | null;
        backupPath?: string | null;
        sizeBytes?: bigint;
        errorMessage?: string;
    }): Promise<BackupLog>;
    static deleteJob(id: string): Promise<BackupLog>;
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
//# sourceMappingURL=backup.repository.d.ts.map