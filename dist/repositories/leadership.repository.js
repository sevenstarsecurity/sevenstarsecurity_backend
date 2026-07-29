"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadershipRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class LeadershipRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    /**
     * Returns all active leaders of the given type, ordered by displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static async findActiveMembers(type) {
        return prisma_1.default.leadershipMember.findMany({
            where: { type, isActive: true },
            orderBy: { displayOrder: "asc" },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.leadershipMember.findUnique({ where: { id } });
    }
    /**
     * Finds a member matching the given name within the same type.
     * Excludes the record identified by `excludeId` to support update duplicate checks.
     */
    static async findByName(type, name, excludeId) {
        return prisma_1.default.leadershipMember.findFirst({
            where: {
                type,
                name: { equals: name, mode: "insensitive" },
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    /**
     * Finds a member with the given displayOrder within the same type.
     * Excludes `excludeId` for update safety.
     */
    static async findByDisplayOrder(type, order, excludeId) {
        return prisma_1.default.leadershipMember.findFirst({
            where: {
                type,
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    /**
     * Returns the highest displayOrder value for a given type, or 0 if none exist.
     */
    static async findHighestDisplayOrder(type) {
        const highest = await prisma_1.default.leadershipMember.findFirst({
            where: { type },
            orderBy: { displayOrder: "desc" },
            select: { displayOrder: true },
        });
        return highest?.displayOrder ?? 0;
    }
    /**
     * Counts the number of currently active members for a given type.
     * Used to enforce the maximum-active-leaders business rule.
     */
    static async countActiveMembers(type, excludeId) {
        return prisma_1.default.leadershipMember.count({
            where: {
                type,
                isActive: true,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    // ── Query with Search & Pagination ────────────────────────────────────────
    static async findManyWithPagination(type, query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = { type };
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
        const [members, total] = await Promise.all([
            prisma_1.default.leadershipMember.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.leadershipMember.count({ where }),
        ]);
        return { members, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(type, fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            type,
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.leadershipMember.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.leadershipMember.create({
            data: {
                type: data.type,
                name: data.name,
                role: data.role,
                message: data.message || null,
                imageUrl: data.imageUrl,
                cloudinaryId: data.cloudinaryId,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.leadershipMember.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.leadershipMember.update({
            where: { id },
            data: { isActive },
        });
    }
    /**
     * Atomically updates displayOrder for multiple members using a Prisma transaction.
     * This guarantees that partial updates are rolled back if any individual update fails.
     */
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.leadershipMember.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.leadershipMember.delete({ where: { id } });
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.LeadershipRepository = LeadershipRepository;
//# sourceMappingURL=leadership.repository.js.map