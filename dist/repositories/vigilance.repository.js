"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VigilanceRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class VigilanceRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    /**
     * Returns all active vigilance images ordered by displayOrder ASC.
     */
    static async findActiveImages() {
        return prisma_1.default.vigilanceImage.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.vigilanceImage.findUnique({ where: { id } });
    }
    static async findByDisplayOrder(order, excludeId) {
        return prisma_1.default.vigilanceImage.findFirst({
            where: {
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.vigilanceImage.findFirst({
            orderBy: { displayOrder: "desc" },
            select: { displayOrder: true },
        });
        return highest?.displayOrder ?? 0;
    }
    static async countActiveImages(excludeId) {
        return prisma_1.default.vigilanceImage.count({
            where: {
                isActive: true,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    // ── Query with Search & Pagination ────────────────────────────────────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [images, total] = await Promise.all([
            prisma_1.default.vigilanceImage.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.vigilanceImage.count({ where }),
        ]);
        return { images, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.vigilanceImage.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.vigilanceImage.create({
            data: {
                imageUrl: data.imageUrl,
                cloudinaryId: data.cloudinaryId,
                caption: data.caption || null,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.vigilanceImage.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.vigilanceImage.update({
            where: { id },
            data: { isActive },
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.vigilanceImage.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.vigilanceImage.delete({ where: { id } });
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.VigilanceRepository = VigilanceRepository;
//# sourceMappingURL=vigilance.repository.js.map