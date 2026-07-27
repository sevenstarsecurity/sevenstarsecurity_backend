import prisma from "@/lib/prisma";
import { BackupLog, BackupConfig, BackupStatus, BackupFrequency, BackupDestination, BackupType } from "@prisma/client";

export class BackupRepository {
  // ── Backup Config (Schedule) ─────────────────────────────────────────────

  public static async findConfig(): Promise<BackupConfig | null> {
    return prisma.backupConfig.findFirst();
  }

  public static async upsertSchedule(data: {
    frequency: BackupFrequency;
    destination?: BackupDestination;
    retentionCount?: number;
  }): Promise<BackupConfig> {
    const existing = await this.findConfig();
    if (existing) {
      return prisma.backupConfig.update({
        where: { id: existing.id },
        data: {
          frequency: data.frequency,
          ...(data.destination !== undefined && { destination: data.destination }),
          ...(data.retentionCount !== undefined && { retentionCount: data.retentionCount }),
        },
      });
    }
    return prisma.backupConfig.create({
      data: {
        frequency: data.frequency,
        destination: data.destination ?? "LOCAL",
        retentionCount: data.retentionCount ?? 7,
      },
    });
  }

  public static async updateScheduleStatus(isEnabled: boolean): Promise<BackupConfig> {
    const config = await this.findConfig();
    if (!config) {
      return prisma.backupConfig.create({
        data: { isEnabled },
      });
    }
    return prisma.backupConfig.update({
      where: { id: config.id },
      data: { isEnabled },
    });
  }

  public static async updateScheduleTimestamps(
    lastRunAt: Date,
    nextRunAt: Date | null
  ): Promise<BackupConfig> {
    const config = await this.findConfig();
    if (!config) throw new Error("No backup config found");
    return prisma.backupConfig.update({
      where: { id: config.id },
      data: { lastRunAt, nextRunAt },
    });
  }

  // ── Backup Jobs (Logs) ──────────────────────────────────────────────────

  public static async findAllJobs(limit = 50): Promise<BackupLog[]> {
    return prisma.backupLog.findMany({
      orderBy: { startedAt: "desc" },
      take: limit,
    });
  }

  public static async findJobById(id: string): Promise<BackupLog | null> {
    return prisma.backupLog.findUnique({ where: { id } });
  }

  public static async createJob(data: {
    type: BackupType;
    frequency?: BackupFrequency;
    destination?: BackupDestination;
  }): Promise<BackupLog> {
    return prisma.backupLog.create({
      data: {
        type: data.type,
        status: "RUNNING",
        frequency: data.frequency,
        destination: data.destination ?? "LOCAL",
        startedAt: new Date(),
      },
    });
  }

  public static async updateJobStatus(
    id: string,
    status: BackupStatus,
    data?: {
      fileUrl?: string | null;
      backupPath?: string | null;
      sizeBytes?: bigint;
      errorMessage?: string;
    }
  ): Promise<BackupLog> {
    const updateData: Record<string, unknown> = { status };
    if (status === "SUCCESS" || status === "FAILED") {
      updateData.finishedAt = new Date();
    }
    if (data) {
      if (data.fileUrl !== undefined) updateData.fileUrl = data.fileUrl;
      if (data.backupPath !== undefined) updateData.backupPath = data.backupPath;
      if (data.sizeBytes !== undefined) updateData.sizeBytes = data.sizeBytes;
      if (data.errorMessage !== undefined) updateData.errorMessage = data.errorMessage;
    }

    return prisma.backupLog.update({
      where: { id },
      data: updateData,
    });
  }

  public static async deleteJob(id: string): Promise<BackupLog> {
    return prisma.backupLog.delete({ where: { id } });
  }

  // ── Activity Log ────────────────────────────────────────────────────────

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
