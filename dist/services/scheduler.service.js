"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchedulerService = void 0;
const node_cron_1 = require("node-cron");
const backup_service_1 = require("./backup.service");
const FREQUENCY_TO_CRON = {
    HOURLY: "0 * * * *",
    DAILY: "0 3 * * *",
    WEEKLY: "0 3 * * 0",
    MONTHLY: "0 3 1 * *",
};
class SchedulerService {
    static tasks = new Map();
    static isInitialized = false;
    static async initialize() {
        if (this.isInitialized)
            return;
        const cronExpression = process.env.BACKUP_CRON;
        if (cronExpression) {
            this.registerTask("custom-backup", cronExpression, async () => {
                await backup_service_1.BackupService.executeScheduledBackup();
            });
            this.isInitialized = true;
            return;
        }
        const { BackupRepository } = await Promise.resolve().then(() => __importStar(require("../repositories/backup.repository")));
        const config = await BackupRepository.findConfig();
        if (config?.isEnabled) {
            this.startSchedule(config.frequency);
        }
        this.isInitialized = true;
    }
    static startSchedule(frequency) {
        this.stopSchedule();
        const expression = FREQUENCY_TO_CRON[frequency];
        this.registerTask("backup-schedule", expression, async () => {
            await backup_service_1.BackupService.executeScheduledBackup();
        });
    }
    static stopSchedule() {
        const existing = this.tasks.get("backup-schedule");
        if (existing) {
            existing.task.stop();
            this.tasks.delete("backup-schedule");
        }
    }
    static isRunning() {
        return this.tasks.has("backup-schedule");
    }
    static getActiveTasks() {
        return Array.from(this.tasks.values()).map((t) => ({
            name: t.name,
            expression: t.expression,
        }));
    }
    static registerTask(name, expression, callback) {
        this.stopTask(name);
        const valid = (0, node_cron_1.validate)(expression);
        if (!valid) {
            console.warn(`[Scheduler] Invalid cron expression: ${expression}`);
            return;
        }
        const task = (0, node_cron_1.schedule)(expression, async () => {
            try {
                await callback();
            }
            catch (error) {
                console.error(`[Scheduler] Task "${name}" failed:`, error);
            }
        });
        this.tasks.set(name, { name, task, expression });
    }
    static stopTask(name) {
        const existing = this.tasks.get(name);
        if (existing) {
            existing.task.stop();
            this.tasks.delete(name);
        }
    }
}
exports.SchedulerService = SchedulerService;
//# sourceMappingURL=scheduler.service.js.map