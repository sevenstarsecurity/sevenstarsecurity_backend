import { Request } from "express";
import { BackupFrequency, BackupDestination } from "@prisma/client";
import prisma from "@/lib/prisma";
import { BackupRepository } from "@/repositories/backup.repository";
import { BackupJobResponse, BackupScheduleInput, BackupScheduleResponse } from "@/types/infrastructure.types";
import { getBackupProvider } from "@/interfaces/backup-provider.interface";
import { NotFoundError, ConflictError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { SchedulerService } from "./scheduler.service";

export class BackupService {
  public static async getBackupHistory(limit = 50): Promise<{ jobs: BackupJobResponse[]; total: number }> {
    const [jobs, total] = await Promise.all([
      BackupRepository.findAllJobs(limit),
      prisma.backupLog.count(),
    ]);
    return { jobs, total };
  }

  public static async getBackupJob(id: string): Promise<BackupJobResponse> {
    const job = await BackupRepository.findJobById(id);
    if (!job) {
      throw new NotFoundError(`Backup job '${id}' not found`);
    }
    return job;
  }

  public static async triggerManualBackup(adminId: string, req: Request): Promise<BackupJobResponse> {
    const runningJobs = await BackupRepository.findAllJobs(1);
    const hasRunning = runningJobs.some((j) => j.status === "RUNNING");
    if (hasRunning) {
      throw new ConflictError("A backup is already in progress");
    }

    const config = await BackupRepository.findConfig();
    const destination = config?.destination ?? "LOCAL";

    const job = await BackupRepository.createJob({
      type: "MANUAL",
      destination: destination as BackupDestination,
    });

    const provider = getBackupProvider(destination);
    const result = await provider.execute(job.id);

    if (result.success) {
      await BackupRepository.updateJobStatus(job.id, "SUCCESS", {
        fileUrl: result.fileUrl,
        backupPath: result.backupPath,
        sizeBytes: result.sizeBytes,
      });
    } else {
      await BackupRepository.updateJobStatus(job.id, "FAILED", {
        errorMessage: result.errorMessage ?? "Backup execution returned no error message",
      });
    }

    const updatedJob = await BackupRepository.findJobById(job.id);

    await BackupRepository.writeActivityLog({
      adminId,
      action: result.success ? "BACKUP_CREATED" : "BACKUP_FAILED",
      entity: "BackupLog",
      entityId: job.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { status: result.success ? "SUCCESS" : "FAILED" },
    });

    const config2 = await BackupRepository.findConfig();
    if (config2) {
      await BackupRepository.updateScheduleTimestamps(new Date(), config2.nextRunAt);
    }

    return updatedJob!;
  }

  public static async executeScheduledBackup(): Promise<void> {
    const config = await BackupRepository.findConfig();
    if (!config?.isEnabled) return;

    const job = await BackupRepository.createJob({
      type: "SCHEDULED",
      frequency: config.frequency,
      destination: config.destination,
    });

    const provider = getBackupProvider(config.destination);
    const result = await provider.execute(job.id);

    if (result.success) {
      await BackupRepository.updateJobStatus(job.id, "SUCCESS", {
        fileUrl: result.fileUrl,
        backupPath: result.backupPath,
        sizeBytes: result.sizeBytes,
      });
    } else {
      await BackupRepository.updateJobStatus(job.id, "FAILED", {
        errorMessage: result.errorMessage ?? "Scheduled backup failed",
      });
    }

    const action = result.success ? "BACKUP_COMPLETED" : "BACKUP_FAILED";
    await BackupRepository.writeActivityLog({
      action,
      entity: "BackupLog",
      entityId: job.id,
      ipAddress: "127.0.0.1",
      userAgent: "system",
      requestMethod: "SYSTEM",
      requestUrl: "/system/backup",
      newData: { status: result.success ? "SUCCESS" : "FAILED" },
    });
  }

  public static async createOrUpdateSchedule(
    input: BackupScheduleInput,
    adminId: string,
    req: Request
  ): Promise<BackupScheduleResponse> {
    const config = await BackupRepository.upsertSchedule({
      frequency: input.frequency,
      destination: input.destination,
      retentionCount: input.retentionCount,
    });

    SchedulerService.startSchedule(input.frequency);

    await BackupRepository.writeActivityLog({
      adminId,
      action: "BACKUP_SCHEDULE_UPDATED",
      entity: "BackupConfig",
      entityId: config.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { frequency: input.frequency, destination: input.destination, retentionCount: input.retentionCount },
    });

    return config;
  }

  public static async getSchedule(): Promise<BackupScheduleResponse | null> {
    return BackupRepository.findConfig();
  }

  public static async updateScheduleStatus(
    isEnabled: boolean,
    adminId: string,
    req: Request
  ): Promise<BackupScheduleResponse> {
    const config = await BackupRepository.updateScheduleStatus(isEnabled);

    if (isEnabled) {
      SchedulerService.startSchedule(config.frequency);
    } else {
      SchedulerService.stopSchedule();
    }

    await BackupRepository.writeActivityLog({
      adminId,
      action: "BACKUP_SCHEDULE_UPDATED",
      entity: "BackupConfig",
      entityId: config.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { isEnabled },
    });

    return config;
  }

  public static async deleteBackupJob(
    id: string,
    adminId: string,
    req: Request
  ): Promise<void> {
    const job = await BackupRepository.findJobById(id);
    if (!job) {
      throw new NotFoundError(`Backup job '${id}' not found`);
    }

    await BackupRepository.deleteJob(id);

    await BackupRepository.writeActivityLog({
      adminId,
      action: "BACKUP_DELETED",
      entity: "BackupLog",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { type: job.type, status: job.status },
    });
  }
}

