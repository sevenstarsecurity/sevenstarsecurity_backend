"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class ClientRepository {
    // ── Public Fetch ──────────────────────────────
    static async findActiveClients() {
        return prisma_1.default.client.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
        });
    }
    // ── Admin Finders ─────────────────────────────
    static async findById(id) {
        return prisma_1.default.client.findUnique({ where: { id } });
    }
    static async findByName(name, excludeId) {
        return prisma_1.default.client.findFirst({
            where: {
                name: { equals: name, mode: "insensitive" },
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findByDisplayOrder(order, excludeId) {
        return prisma_1.default.client.findFirst({
            where: {
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.client.findFirst({
            orderBy: { displayOrder: "desc" },
            select: { displayOrder: true },
        });
        return highest?.displayOrder ?? 0;
    }
    // ── Query with Search & Pagination ───────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.name = { contains: query.search, mode: "insensitive" };
        }
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [clients, total] = await Promise.all([
            prisma_1.default.client.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.client.count({ where }),
        ]);
        return { clients, total };
    }
    // ── Display Order Shift ──────────────────────
    static async shiftDisplayOrders(fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.client.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────
    static async create(data) {
        return prisma_1.default.client.create({
            data: {
                name: data.name,
                logoUrl: data.logoUrl,
                cloudinaryId: data.cloudinaryId,
                websiteUrl: data.websiteUrl || null,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.client.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.client.update({
            where: { id },
            data: { isActive },
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.client.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.client.delete({ where: { id } });
    }
    // ── Activity Log Writer ──────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.ClientRepository = ClientRepository;
//# sourceMappingURL=client.repository.js.map