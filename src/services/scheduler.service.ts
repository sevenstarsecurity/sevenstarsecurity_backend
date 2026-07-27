import { schedule, validate, ScheduledTask as CronTask } from "node-cron";
import { BackupFrequency } from "@prisma/client";
import { BackupService } from "./backup.service";

type ScheduledTaskEntry = {
  name: string;
  task: CronTask;
  expression: string;
};

const FREQUENCY_TO_CRON: Record<BackupFrequency, string> = {
  HOURLY: "0 * * * *",
  DAILY: "0 3 * * *",
  WEEKLY: "0 3 * * 0",
  MONTHLY: "0 3 1 * *",
};

export class SchedulerService {
  private static tasks: Map<string, ScheduledTaskEntry> = new Map();
  private static isInitialized = false;

  public static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const cronExpression = process.env.BACKUP_CRON;
    if (cronExpression) {
      this.registerTask("custom-backup", cronExpression, async () => {
        await BackupService.executeScheduledBackup();
      });
      this.isInitialized = true;
      return;
    }

    const { BackupRepository } = await import("@/repositories/backup.repository");
    const config = await BackupRepository.findConfig();

    if (config?.isEnabled) {
      this.startSchedule(config.frequency);
    }

    this.isInitialized = true;
  }

  public static startSchedule(frequency: BackupFrequency): void {
    this.stopSchedule();
    const expression = FREQUENCY_TO_CRON[frequency];
    this.registerTask("backup-schedule", expression, async () => {
      await BackupService.executeScheduledBackup();
    });
  }

  public static stopSchedule(): void {
    const existing = this.tasks.get("backup-schedule");
    if (existing) {
      existing.task.stop();
      this.tasks.delete("backup-schedule");
    }
  }

  public static isRunning(): boolean {
    return this.tasks.has("backup-schedule");
  }

  public static getActiveTasks(): { name: string; expression: string }[] {
    return Array.from(this.tasks.values()).map((t) => ({
      name: t.name,
      expression: t.expression,
    }));
  }

  private static registerTask(
    name: string,
    expression: string,
    callback: () => Promise<void>
  ): void {
    this.stopTask(name);

    const valid = validate(expression);
    if (!valid) {
      console.warn(`[Scheduler] Invalid cron expression: ${expression}`);
      return;
    }

    const task = schedule(expression, async () => {
      try {
        await callback();
      } catch (error) {
        console.error(`[Scheduler] Task "${name}" failed:`, error);
      }
    });

    this.tasks.set(name, { name, task, expression });
  }

  private static stopTask(name: string): void {
    const existing = this.tasks.get(name);
    if (existing) {
      existing.task.stop();
      this.tasks.delete(name);
    }
  }
}
