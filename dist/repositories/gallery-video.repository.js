"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryVideoRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class GalleryVideoRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    static async findActiveVideos() {
        return prisma_1.default.galleryVideo.findMany({
            orderBy: { createdAt: "desc" },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.galleryVideo.findUnique({ where: { id } });
    }
    // ── Query with Search & Pagination ────────────────────────────────────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.title = { contains: query.search, mode: "insensitive" };
        }
        const [videos, total] = await Promise.all([
            prisma_1.default.galleryVideo.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma_1.default.galleryVideo.count({ where }),
        ]);
        return { videos, total };
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.galleryVideo.create({
            data: {
                youtubeUrl: data.youtubeUrl,
                title: data.title,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.galleryVideo.update({
            where: { id },
            data,
        });
    }
    static async delete(id) {
        return prisma_1.default.galleryVideo.delete({ where: { id } });
    }
    // ── Statistics Aggregation ────────────────────────────────────────────────
    static async getVideoStats() {
        const [count, newestItem, oldestItem] = await Promise.all([
            prisma_1.default.galleryVideo.count(),
            prisma_1.default.galleryVideo.findFirst({
                orderBy: { createdAt: "desc" },
                select: { createdAt: true },
            }),
            prisma_1.default.galleryVideo.findFirst({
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
exports.GalleryVideoRepository = GalleryVideoRepository;
//# sourceMappingURL=gallery-video.repository.js.map