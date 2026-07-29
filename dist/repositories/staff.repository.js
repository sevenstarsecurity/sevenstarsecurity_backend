"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class StaffRepository {
    // ── Finders ───────────────────────────────────────────────────────────────
    static async findStaffByBranchId(branchId) {
        return prisma_1.default.branchStaff.findMany({
            where: { branchId },
            orderBy: { displayOrder: "asc" },
        });
    }
    static async findById(id, branchId) {
        return prisma_1.default.branchStaff.findFirst({
            where: {
                id,
                ...(branchId ? { branchId } : {}),
            },
        });
    }
    static async findByNameInBranch(branchId, name, excludeId) {
        return prisma_1.default.branchStaff.findFirst({
            where: {
                branchId,
                name: { equals: name, mode: "insensitive" },
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findByDisplayOrderInBranch(branchId, order, excludeId) {
        return prisma_1.default.branchStaff.findFirst({
            where: {
                branchId,
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrderInBranch(branchId) {
        const highest = await prisma_1.default.branchStaff.findFirst({
            where: { branchId },
            orderBy: { displayOrder: "desc" },
            select: { displayOrder: true },
        });
        return highest?.displayOrder ?? 0;
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrdersInBranch(branchId, fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            branchId,
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.branchStaff.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(branchId, data) {
        return prisma_1.default.branchStaff.create({
            data: {
                branchId,
                name: data.name,
                designation: data.designation,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.branchStaff.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.branchStaff.update({
            where: { id },
            data: { isActive },
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.branchStaff.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.branchStaff.delete({ where: { id } });
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.StaffRepository = StaffRepository;
//# sourceMappingURL=staff.repository.js.map