"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackupRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class BackupRepository {
    // ── Backup Config (Schedule) ─────────────────────────────────────────────
    static async findConfig() {
        return prisma_1.default.backupConfig.findFirst();
    }
    static async upsertSchedule(data) {
        const existing = await this.findConfig();
        if (existing) {
            return prisma_1.default.backupConfig.update({
                where: { id: existing.id },
                data: {
                    frequency: data.frequency,
                    ...(data.destination !== undefined && { destination: data.destination }),
                    ...(data.retentionCount !== undefined && { retentionCount: data.retentionCount }),
                },
            });
        }
        return prisma_1.default.backupConfig.create({
            data: {
                frequency: data.frequency,
                destination: data.destination ?? "LOCAL",
                retentionCount: data.retentionCount ?? 7,
            },
        });
    }
    static async updateScheduleStatus(isEnabled) {
        const config = await this.findConfig();
        if (!config) {
            return prisma_1.default.backupConfig.create({
                data: { isEnabled },
            });
        }
        return prisma_1.default.backupConfig.update({
            where: { id: config.id },
            data: { isEnabled },
        });
    }
    static async updateScheduleTimestamps(lastRunAt, nextRunAt) {
        const config = await this.findConfig();
        if (!config)
            throw new Error("No backup config found");
        return prisma_1.default.backupConfig.update({
            where: { id: config.id },
            data: { lastRunAt, nextRunAt },
        });
    }
    // ── Backup Jobs (Logs) ──────────────────────────────────────────────────
    static async findAllJobs(limit = 50) {
        return prisma_1.default.backupLog.findMany({
            orderBy: { startedAt: "desc" },
            take: limit,
        });
    }
    static async findJobById(id) {
        return prisma_1.default.backupLog.findUnique({ where: { id } });
    }
    static async createJob(data) {
        return prisma_1.default.backupLog.create({
            data: {
                type: data.type,
                status: "RUNNING",
                frequency: data.frequency,
                destination: data.destination ?? "LOCAL",
                startedAt: new Date(),
            },
        });
    }
    static async updateJobStatus(id, status, data) {
        const updateData = { status };
        if (status === "SUCCESS" || status === "FAILED") {
            updateData.finishedAt = new Date();
        }
        if (data) {
            if (data.fileUrl !== undefined)
                updateData.fileUrl = data.fileUrl;
            if (data.backupPath !== undefined)
                updateData.backupPath = data.backupPath;
            if (data.sizeBytes !== undefined)
                updateData.sizeBytes = data.sizeBytes;
            if (data.errorMessage !== undefined)
                updateData.errorMessage = data.errorMessage;
        }
        return prisma_1.default.backupLog.update({
            where: { id },
            data: updateData,
        });
    }
    static async deleteJob(id) {
        return prisma_1.default.backupLog.delete({ where: { id } });
    }
    // ── Activity Log ────────────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.BackupRepository = BackupRepository;
//# sourceMappingURL=backup.repository.js.map