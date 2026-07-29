"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackupService = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
const backup_repository_1 = require("../repositories/backup.repository");
const backup_provider_interface_1 = require("../interfaces/backup-provider.interface");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const scheduler_service_1 = require("./scheduler.service");
class BackupService {
    static async getBackupHistory(limit = 50) {
        const [jobs, total] = await Promise.all([
            backup_repository_1.BackupRepository.findAllJobs(limit),
            prisma_1.default.backupLog.count(),
        ]);
        return { jobs, total };
    }
    static async getBackupJob(id) {
        const job = await backup_repository_1.BackupRepository.findJobById(id);
        if (!job) {
            throw new errors_1.NotFoundError(`Backup job '${id}' not found`);
        }
        return job;
    }
    static async triggerManualBackup(adminId, req) {
        const runningJobs = await backup_repository_1.BackupRepository.findAllJobs(1);
        const hasRunning = runningJobs.some((j) => j.status === "RUNNING");
        if (hasRunning) {
            throw new errors_1.ConflictError("A backup is already in progress");
        }
        const config = await backup_repository_1.BackupRepository.findConfig();
        const destination = config?.destination ?? "LOCAL";
        const job = await backup_repository_1.BackupRepository.createJob({
            type: "MANUAL",
            destination: destination,
        });
        const provider = (0, backup_provider_interface_1.getBackupProvider)(destination);
        const result = await provider.execute(job.id);
        if (result.success) {
            await backup_repository_1.BackupRepository.updateJobStatus(job.id, "SUCCESS", {
                fileUrl: result.fileUrl,
                backupPath: result.backupPath,
                sizeBytes: result.sizeBytes,
            });
        }
        else {
            await backup_repository_1.BackupRepository.updateJobStatus(job.id, "FAILED", {
                errorMessage: result.errorMessage ?? "Backup execution returned no error message",
            });
        }
        const updatedJob = await backup_repository_1.BackupRepository.findJobById(job.id);
        await backup_repository_1.BackupRepository.writeActivityLog({
            adminId,
            action: result.success ? "BACKUP_CREATED" : "BACKUP_FAILED",
            entity: "BackupLog",
            entityId: job.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { status: result.success ? "SUCCESS" : "FAILED" },
        });
        const config2 = await backup_repository_1.BackupRepository.findConfig();
        if (config2) {
            await backup_repository_1.BackupRepository.updateScheduleTimestamps(new Date(), config2.nextRunAt);
        }
        return updatedJob;
    }
    static async executeScheduledBackup() {
        const config = await backup_repository_1.BackupRepository.findConfig();
        if (!config?.isEnabled)
            return;
        const job = await backup_repository_1.BackupRepository.createJob({
            type: "SCHEDULED",
            frequency: config.frequency,
            destination: config.destination,
        });
        const provider = (0, backup_provider_interface_1.getBackupProvider)(config.destination);
        const result = await provider.execute(job.id);
        if (result.success) {
            await backup_repository_1.BackupRepository.updateJobStatus(job.id, "SUCCESS", {
                fileUrl: result.fileUrl,
                backupPath: result.backupPath,
                sizeBytes: result.sizeBytes,
            });
        }
        else {
            await backup_repository_1.BackupRepository.updateJobStatus(job.id, "FAILED", {
                errorMessage: result.errorMessage ?? "Scheduled backup failed",
            });
        }
        const action = result.success ? "BACKUP_COMPLETED" : "BACKUP_FAILED";
        await backup_repository_1.BackupRepository.writeActivityLog({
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
    static async createOrUpdateSchedule(input, adminId, req) {
        const config = await backup_repository_1.BackupRepository.upsertSchedule({
            frequency: input.frequency,
            destination: input.destination,
            retentionCount: input.retentionCount,
        });
        scheduler_service_1.SchedulerService.startSchedule(input.frequency);
        await backup_repository_1.BackupRepository.writeActivityLog({
            adminId,
            action: "BACKUP_SCHEDULE_UPDATED",
            entity: "BackupConfig",
            entityId: config.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { frequency: input.frequency, destination: input.destination, retentionCount: input.retentionCount },
        });
        return config;
    }
    static async getSchedule() {
        return backup_repository_1.BackupRepository.findConfig();
    }
    static async updateScheduleStatus(isEnabled, adminId, req) {
        const config = await backup_repository_1.BackupRepository.updateScheduleStatus(isEnabled);
        if (isEnabled) {
            scheduler_service_1.SchedulerService.startSchedule(config.frequency);
        }
        else {
            scheduler_service_1.SchedulerService.stopSchedule();
        }
        await backup_repository_1.BackupRepository.writeActivityLog({
            adminId,
            action: "BACKUP_SCHEDULE_UPDATED",
            entity: "BackupConfig",
            entityId: config.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { isEnabled },
        });
        return config;
    }
    static async deleteBackupJob(id, adminId, req) {
        const job = await backup_repository_1.BackupRepository.findJobById(id);
        if (!job) {
            throw new errors_1.NotFoundError(`Backup job '${id}' not found`);
        }
        await backup_repository_1.BackupRepository.deleteJob(id);
        await backup_repository_1.BackupRepository.writeActivityLog({
            adminId,
            action: "BACKUP_DELETED",
            entity: "BackupLog",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { type: job.type, status: job.status },
        });
    }
}
exports.BackupService = BackupService;
//# sourceMappingURL=backup.service.js.map