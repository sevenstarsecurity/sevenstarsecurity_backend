"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class ContactRepository {
    // ── Finders ───────────────────────────────────────────────────────────────
    static async findById(id) {
        return prisma_1.default.contactSubmission.findUnique({ where: { id } });
    }
    // ── Query with Search, Filtering & Pagination ─────────────────────────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.OR = [
                { name: { contains: query.search, mode: "insensitive" } },
                { email: { contains: query.search, mode: "insensitive" } },
                { phone: { contains: query.search, mode: "insensitive" } },
                { details: { contains: query.search, mode: "insensitive" } },
            ];
        }
        if (query.sector) {
            where.sector = query.sector;
        }
        if (query.status && query.status !== "all") {
            where.status = query.status;
        }
        if (query.startDate || query.endDate) {
            where.createdAt = {};
            if (query.startDate) {
                where.createdAt.gte = new Date(query.startDate);
            }
            if (query.endDate) {
                where.createdAt.lte = new Date(query.endDate);
            }
        }
        const [contacts, total] = await Promise.all([
            prisma_1.default.contactSubmission.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            prisma_1.default.contactSubmission.count({ where }),
        ]);
        return { contacts, total };
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(data) {
        return prisma_1.default.contactSubmission.create({
            data: {
                name: data.name,
                email: data.email.toLowerCase(),
                phone: data.phone,
                sector: data.sector,
                details: data.details,
                status: "NEW",
            },
        });
    }
    static async updateStatus(id, status) {
        return prisma_1.default.contactSubmission.update({
            where: { id },
            data: { status },
        });
    }
    static async bulkUpdateStatus(ids, status) {
        return prisma_1.default.contactSubmission.updateMany({
            where: { id: { in: ids } },
            data: { status },
        });
    }
    static async delete(id) {
        return prisma_1.default.contactSubmission.delete({ where: { id } });
    }
    // ── Statistics Aggregation ────────────────────────────────────────────────
    static async getStats() {
        const [totalContacts, newContacts, readContacts, archivedContacts, sectorGroup,] = await Promise.all([
            prisma_1.default.contactSubmission.count(),
            prisma_1.default.contactSubmission.count({ where: { status: "NEW" } }),
            prisma_1.default.contactSubmission.count({ where: { status: "READ" } }),
            prisma_1.default.contactSubmission.count({ where: { status: "ARCHIVED" } }),
            prisma_1.default.contactSubmission.groupBy({
                by: ["sector"],
                _count: { sector: true },
                orderBy: { _count: { sector: "desc" } },
                take: 1,
            }),
        ]);
        const mostSelectedSector = sectorGroup.length > 0 ? sectorGroup[0].sector : null;
        return {
            totalContacts,
            newContacts,
            readContacts,
            archivedContacts,
            mostSelectedSector,
        };
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.ContactRepository = ContactRepository;
//# sourceMappingURL=contact.repository.js.map