"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryImageRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class GalleryImageRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    static async findActiveImages() {
        return prisma_1.default.galleryImage.findMany({
            orderBy: { displayOrder: "asc" },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.galleryImage.findUnique({ where: { id } });
    }
    static async findByIds(ids) {
        return prisma_1.default.galleryImage.findMany({
            where: { id: { in: ids } },
        });
    }
    static async findByDisplayOrder(order, excludeId) {
        return prisma_1.default.galleryImage.findFirst({
            where: {
                displayOrder: order,
                ...(excludeId ? { id: { not: excludeId } } : {}),
            },
        });
    }
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.galleryImage.findFirst({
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
            where.caption = { contains: query.search, mode: "insensitive" };
        }
        const [images, total] = await Promise.all([
            prisma_1.default.galleryImage.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.galleryImage.count({ where }),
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
        await prisma_1.default.galleryImage.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.galleryImage.create({
            data: {
                imageUrl: data.imageUrl,
                cloudinaryId: data.cloudinaryId,
                caption: data.caption || null,
                displayOrder: data.displayOrder ?? 0,
            },
        });
    }
    static async createMany(imagesData) {
        return prisma_1.default.$transaction(imagesData.map((img) => prisma_1.default.galleryImage.create({
            data: {
                imageUrl: img.imageUrl,
                cloudinaryId: img.cloudinaryId,
                caption: img.caption || null,
                displayOrder: img.displayOrder ?? 0,
            },
        })));
    }
    static async update(id, data) {
        return prisma_1.default.galleryImage.update({
            where: { id },
            data,
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.galleryImage.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.galleryImage.delete({ where: { id } });
    }
    static async deleteManyInTransaction(ids) {
        return prisma_1.default.galleryImage.deleteMany({
            where: { id: { in: ids } },
        });
    }
    // ── Statistics Aggregation ────────────────────────────────────────────────
    static async getImageStats() {
        const [count, newestItem, oldestItem] = await Promise.all([
            prisma_1.default.galleryImage.count(),
            prisma_1.default.galleryImage.findFirst({
                orderBy: { createdAt: "desc" },
                select: { createdAt: true },
            }),
            prisma_1.default.galleryImage.findFirst({
                orderBy: { createdAt: "asc" },
                select: { createdAt: true },
            }),
        ]);
        return {
            count,
            newest: newestItem?.createdAt ?? null,
            oldest: oldestItem?.createdAt ?? null,
        };
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.GalleryImageRepository = GalleryImageRepository;
//# sourceMappingURL=gallery-image.repository.js.map