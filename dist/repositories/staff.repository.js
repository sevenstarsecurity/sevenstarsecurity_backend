"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class StaffRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    /**
     * Returns all active staff members ordered by displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static async findActiveStaff() {
        return prisma_1.default.staff.findMany({
            where: { isActive: true },
            orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.staff.findUnique({ where: { id } });
    }
    /**
     * Finds a staff member matching the given name.
     * Excludes the record identified by `excludeId` to support update duplicate checks.
     */
    static async findByName(name, excludeId) {
        return prisma_1.default.staff.findFirst({
            where: {
                name: { equals: name, mode: "insensitive" },
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    /**
     * Finds a staff member with the given displayOrder.
     * Excludes `excludeId` for update safety.
     */
    static async findByDisplayOrder(order, excludeId) {
        return prisma_1.default.staff.findFirst({
            where: {
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    /**
     * Returns the highest displayOrder value, or 0 if none exist.
     */
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.staff.findFirst({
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
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: "insensitive" } },
                { role: { contains: query.search, mode: "insensitive" } },
            ];
        }
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [staff, total] = await Promise.all([
            prisma_1.default.staff.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.staff.count({ where }),
        ]);
        return { staff, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.staff.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.staff.create({
            data: {
                name: data.name,
                role: data.role,
                imageUrl: data.imageUrl,
                cloudinaryId: data.cloudinaryId,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.staff.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.staff.update({
            where: { id },
            data: { isActive },
        });
    }
    /**
     * Atomically updates displayOrder for multiple staff members using a Prisma transaction.
     */
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.staff.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.staff.delete({ where: { id } });
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.StaffRepository = StaffRepository;
//# sourceMappingURL=staff.repository.js.map