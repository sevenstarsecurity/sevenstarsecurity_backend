"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class BranchRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    /**
     * Returns all active branches ordered by displayOrder ASC,
     * including active staff members ordered by displayOrder ASC.
     */
    static async findActiveBranches() {
        return prisma_1.default.branch.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
            include: {
                staffMembers: {
                    where: { isActive: true },
                    orderBy: { displayOrder: "asc" },
                },
            },
        });
    }
    /**
     * Returns an active branch by ID including active staff members.
     */
    static async findActiveBranchById(id) {
        return prisma_1.default.branch.findFirst({
            where: { id, isActive: true },
            include: {
                staffMembers: {
                    where: { isActive: true },
                    orderBy: { displayOrder: "asc" },
                },
            },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id, includeStaff = true) {
        return prisma_1.default.branch.findUnique({
            where: { id },
            ...(includeStaff
                ? {
                    include: {
                        staffMembers: {
                            orderBy: { displayOrder: "asc" },
                        },
                    },
                }
                : {}),
        });
    }
    static async findByName(name, excludeId) {
        return prisma_1.default.branch.findFirst({
            where: {
                name: { equals: name, mode: "insensitive" },
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findByDisplayOrder(order, excludeId) {
        return prisma_1.default.branch.findFirst({
            where: {
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.branch.findFirst({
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
                { address: { contains: query.search, mode: "insensitive" } },
                { email: { contains: query.search, mode: "insensitive" } },
                { phone: { contains: query.search, mode: "insensitive" } },
            ];
        }
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [branches, total] = await Promise.all([
            prisma_1.default.branch.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
                include: {
                    staffMembers: {
                        orderBy: { displayOrder: "asc" },
                    },
                },
            }),
            prisma_1.default.branch.count({ where }),
        ]);
        return { branches, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.branch.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.branch.create({
            data: {
                name: data.name,
                address: data.address,
                phone: data.phone || "",
                mobile: data.mobile || null,
                email: data.email || null,
                latitude: data.latitude ?? null,
                longitude: data.longitude ?? null,
                googleMapsUrl: data.googleMapsUrl || null,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.branch.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.branch.update({
            where: { id },
            data: { isActive },
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.branch.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.branch.delete({
            where: { id },
            include: { staffMembers: true },
        });
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.BranchRepository = BranchRepository;
//# sourceMappingURL=branch.repository.js.map