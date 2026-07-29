"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class NewsletterRepository {
    // ── Finders ───────────────────────────────────────────────────────────────
    static async findByEmail(email) {
        return prisma_1.default.newsletterSubscriber.findUnique({
            where: { email: email.toLowerCase() },
        });
    }
    static async findByToken(token) {
        return prisma_1.default.newsletterSubscriber.findUnique({
            where: { unsubscribeToken: token },
        });
    }
    static async findById(id) {
        return prisma_1.default.newsletterSubscriber.findUnique({
            where: { id },
        });
    }
    // ── Query with Search & Pagination ────────────────────────────────────────
    static async findManyWithPagination(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const skip = (page - 1) * limit;
        const where = {};
        if (query.search) {
            where.email = { contains: query.search, mode: "insensitive" };
        }
        if (query.status === "subscribed") {
            where.isSubscribed = true;
        }
        else if (query.status === "unsubscribed") {
            where.isSubscribed = false;
        }
        const [subscribers, total] = await Promise.all([
            prisma_1.default.newsletterSubscriber.findMany({
                where,
                orderBy: { subscribedAt: "desc" },
                skip,
                take: limit,
            }),
            prisma_1.default.newsletterSubscriber.count({ where }),
        ]);
        return { subscribers, total };
    }
    static async findAllForExport() {
        return prisma_1.default.newsletterSubscriber.findMany({
            orderBy: { subscribedAt: "desc" },
        });
    }
    // ── Mutations ─────────────────────────────────────────────────────────────
    static async create(email, unsubscribeToken) {
        return prisma_1.default.newsletterSubscriber.create({
            data: {
                email: email.toLowerCase(),
                unsubscribeToken,
                isSubscribed: true,
            },
        });
    }
    static async resubscribe(id, unsubscribeToken) {
        return prisma_1.default.newsletterSubscriber.update({
            where: { id },
            data: {
                isSubscribed: true,
                unsubscribedAt: null,
                unsubscribeToken,
                subscribedAt: new Date(),
            },
        });
    }
    static async unsubscribe(id) {
        return prisma_1.default.newsletterSubscriber.update({
            where: { id },
            data: {
                isSubscribed: false,
                unsubscribedAt: new Date(),
            },
        });
    }
    static async delete(id) {
        return prisma_1.default.newsletterSubscriber.delete({ where: { id } });
    }
    // ── Statistics Aggregation ────────────────────────────────────────────────
    static async getStats() {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const [totalSubscribers, activeSubscribers, unsubscribed, todaySubscribers] = await Promise.all([
            prisma_1.default.newsletterSubscriber.count(),
            prisma_1.default.newsletterSubscriber.count({ where: { isSubscribed: true } }),
            prisma_1.default.newsletterSubscriber.count({ where: { isSubscribed: false } }),
            prisma_1.default.newsletterSubscriber.count({
                where: { subscribedAt: { gte: startOfToday } },
            }),
        ]);
        return {
            totalSubscribers,
            activeSubscribers,
            unsubscribed,
            todaySubscribers,
        };
    }
    // ── Activity Log Writer ───────────────────────────────────────────────────
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.NewsletterRepository = NewsletterRepository;
//# sourceMappingURL=newsletter.repository.js.map