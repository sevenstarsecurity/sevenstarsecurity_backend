"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfDocumentRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class PdfDocumentRepository {
    // ── Public Fetch ──────────────────────────────────────────────────────────
    static async findActiveDocuments() {
        return prisma_1.default.pdfDocument.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: "asc" },
        });
    }
    // ── Admin Finders ─────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.pdfDocument.findUnique({ where: { id } });
    }
    static async findHighestDisplayOrder() {
        const highest = await prisma_1.default.pdfDocument.findFirst({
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
                { title: { contains: query.search, mode: "insensitive" } },
                { description: { contains: query.search, mode: "insensitive" } },
            ];
        }
        if (query.status === "active") {
            where.isActive = true;
        }
        else if (query.status === "inactive") {
            where.isActive = false;
        }
        const [documents, total] = await Promise.all([
            prisma_1.default.pdfDocument.findMany({
                where,
                orderBy: { displayOrder: "asc" },
                skip,
                take: limit,
            }),
            prisma_1.default.pdfDocument.count({ where }),
        ]);
        return { documents, total };
    }
    // ── Display Order Shift ───────────────────────────────────────────────────
    static async shiftDisplayOrders(fromOrder, options) {
        const { toOrder, increment = 1, excludeId } = options ?? {};
        const where = {
            displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
        };
        if (excludeId)
            where.id = { not: excludeId };
        await prisma_1.default.pdfDocument.updateMany({ where, data: { displayOrder: { increment } } });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.pdfDocument.create({
            data: {
                title: data.title,
                description: data.description || null,
                fileUrl: data.fileUrl,
                displayOrder: data.displayOrder ?? 0,
                isActive: data.isActive ?? true,
            },
        });
    }
    static async update(id, data) {
        return prisma_1.default.pdfDocument.update({
            where: { id },
            data,
        });
    }
    static async updateStatus(id, isActive) {
        return prisma_1.default.pdfDocument.update({
            where: { id },
            data: { isActive },
        });
    }
    static async reorder(items) {
        await prisma_1.default.$transaction(items.map((item) => prisma_1.default.pdfDocument.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
        })));
    }
    static async delete(id) {
        return prisma_1.default.pdfDocument.delete({ where: { id } });
    }
    // ── Statistics ────────────────────────────────────────────────────────────
    static async getStats() {
        const [total, active] = await Promise.all([
            prisma_1.default.pdfDocument.count(),
            prisma_1.default.pdfDocument.count({ where: { isActive: true } }),
        ]);
        return { total, active };
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.PdfDocumentRepository = PdfDocumentRepository;
//# sourceMappingURL=pdf.repository.js.map