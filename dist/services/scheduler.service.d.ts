import { BackupFrequency } from "@prisma/client";
export declare class SchedulerService {
    private static tasks;
    private static isInitialized;
    static initialize(): Promise<void>;
    static startSchedule(frequency: BackupFrequency): void;
    static stopSchedule(): void;
    static isRunning(): boolean;
    static getActiveTasks(): {
        name: string;
        expression: string;
    }[];
    private static registerTask;
    private static stopTask;
}
//# sourceMappingURL=scheduler.service.d.ts.map