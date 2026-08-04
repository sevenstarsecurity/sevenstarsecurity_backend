"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchStaffRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class BranchStaffRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    /**
     * Returns all active branch staff ordered by branchId, then displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static async findActiveBranchStaff() {
        return prisma_1.default.branchStaff.findMany({
            where: { isActive: true },
            orderBy: [{ branchId: "asc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
        });
    }
    /**
     * Returns all active staff for a specific branch.
     */
    static async findActiveByBranchId(branchId) {
        return prisma_1.default.branchStaff.findMany({
            where: { branchId, isActive: true },
            orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.branchStaff.findUnique({ where: { id } });
    }
    static async findByName(name, branchId, excludeId) {
        return prisma_1.default.branchStaff.findFirst({
            where: {
                name: { equals: name, mode: "insensitive" },
                branchId,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrder(branchId) {
        const highest = await prisma_1.default.branchStaff.findFirst({
            where: { branchId },
            orderBy: { displayOrder: "desc" },
            select: { displayOrder: true },
        });
        return highest?.displayOrder ?? 0;
    }
    // ── Query with Search & Pagination ────────────────────────────────────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.branchId) {
            where.branchId = query.branchId;
        }
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: "insensitive" } },
                { designation: { contains: query.search, mode: "insensitive" } },
            ];
        }
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [branchStaff, total] = await Promise.all([
            prisma_1.default.branchStaff.findMany({
                where,
                orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
                skip,
                take: limit,
                include: { branch: { select: { id: true, name: true } } },
            }),
            prisma_1.default.branchStaff.count({ where }),
        ]);
        return { branchStaff, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(branchId, fromOrder, options) {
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
    static async create(data) {
        return prisma_1.default.branchStaff.create({
            data: {
                branchId: data.branchId,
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
exports.BranchStaffRepository = BranchStaffRepository;
//# sourceMappingURL=branch-staff.repository.js.map