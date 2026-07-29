"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class SettingsRepository {
    static async findAll() {
        return prisma_1.default.systemSetting.findMany({
            orderBy: [{ category: "asc" }, { key: "asc" }],
        });
    }
    static async findByKey(key) {
        return prisma_1.default.systemSetting.findUnique({ where: { key } });
    }
    static async findByCategory(category) {
        return prisma_1.default.systemSetting.findMany({
            where: { category },
            orderBy: { key: "asc" },
        });
    }
    static async upsert(key, data) {
        return prisma_1.default.systemSetting.upsert({
            where: { key },
            create: {
                key: data.key,
                value: data.value,
                type: data.type,
                description: data.description ?? null,
                category: data.category ?? "general",
            },
            update: {
                value: data.value,
                type: data.type,
                description: data.description ?? null,
                category: data.category ?? "general",
            },
        });
    }
    static async updateValue(key, value) {
        return prisma_1.default.systemSetting.update({
            where: { key },
            data: { value },
        });
    }
    static async getBoolean(key) {
        const setting = await this.findByKey(key);
        if (!setting)
            return null;
        return setting.value === "true";
    }
    static async getJson(key) {
        const setting = await this.findByKey(key);
        if (!setting)
            return null;
        try {
            return JSON.parse(setting.value);
        }
        catch {
            return null;
        }
    }
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.SettingsRepository = SettingsRepository;
//# sourceMappingURL=settings.repository.js.map