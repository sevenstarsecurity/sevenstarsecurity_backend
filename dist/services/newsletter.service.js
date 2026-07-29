"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsletterService = void 0;
const crypto_1 = require("crypto");
const newsletter_repository_1 = require("../repositories/newsletter.repository");
const errors_1 = require("../errors");
class NewsletterService {
    // ── Subscribe ──────────────────────────────────────────────────────────────
    static async subscribe(email, adminId, req) {
        const existing = await newsletter_repository_1.NewsletterRepository.findByEmail(email);
        let subscriber;
        if (existing) {
            if (existing.isSubscribed) {
                throw new errors_1.ConflictError("This email is already subscribed to the newsletter.");
            }
            // Re-subscribe — generate a fresh token
            const newToken = (0, crypto_1.randomUUID)();
            subscriber = await newsletter_repository_1.NewsletterRepository.resubscribe(existing.id, newToken);
            await newsletter_repository_1.NewsletterRepository.writeActivityLog({
                adminId,
                action: "NEWSLETTER_RESUBSCRIBE",
                entity: "NewsletterSubscriber",
                entityId: subscriber.id,
                ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
                userAgent: req.headers["user-agent"] || "",
                requestMethod: req.method,
                requestUrl: req.url,
                newData: { email: subscriber.email },
            });
        }
        else {
            const token = (0, crypto_1.randomUUID)();
            subscriber = await newsletter_repository_1.NewsletterRepository.create(email, token);
            await newsletter_repository_1.NewsletterRepository.writeActivityLog({
                adminId,
                action: "NEWSLETTER_SUBSCRIBE",
                entity: "NewsletterSubscriber",
                entityId: subscriber.id,
                ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
                userAgent: req.headers["user-agent"] || "",
                requestMethod: req.method,
                requestUrl: req.url,
                newData: { email: subscriber.email },
            });
        }
        return subscriber;
    }
    // ── Unsubscribe by Token ──────────────────────────────────────────────────
    static async unsubscribeByToken(token, req) {
        const subscriber = await newsletter_repository_1.NewsletterRepository.findByToken(token);
        if (!subscriber) {
            throw new errors_1.NotFoundError("Invalid or expired unsubscribe token.");
        }
        if (!subscriber.isSubscribed) {
            throw new errors_1.ConflictError("This email is already unsubscribed.");
        }
        const updated = await newsletter_repository_1.NewsletterRepository.unsubscribe(subscriber.id);
        await newsletter_repository_1.NewsletterRepository.writeActivityLog({
            action: "NEWSLETTER_UNSUBSCRIBE",
            entity: "NewsletterSubscriber",
            entityId: updated.id,
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            oldData: { isSubscribed: true },
            newData: { isSubscribed: false },
        });
        return updated;
    }
    // ── Verify Token (Check if valid, return subscriber info) ─────────────────
    static async verifyToken(token) {
        const subscriber = await newsletter_repository_1.NewsletterRepository.findByToken(token);
        if (!subscriber) {
            throw new errors_1.NotFoundError("Invalid or expired token.");
        }
        return {
            email: subscriber.email,
            isSubscribed: subscriber.isSubscribed,
        };
    }
    // ── Admin: List Subscribers ───────────────────────────────────────────────
    static async getAdminSubscribers(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const { subscribers, total } = await newsletter_repository_1.NewsletterRepository.findManyWithPagination(query);
        const totalPages = Math.ceil(total / limit);
        return {
            subscribers,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        };
    }
    // ── Admin: Get Subscriber By ID ──────────────────────────────────────────
    static async getSubscriberById(id) {
        const subscriber = await newsletter_repository_1.NewsletterRepository.findById(id);
        if (!subscriber)
            throw new errors_1.NotFoundError("Subscriber not found.");
        return subscriber;
    }
    // ── Admin: Delete Subscriber ──────────────────────────────────────────────
    static async deleteSubscriber(id, adminId, req) {
        const existing = await newsletter_repository_1.NewsletterRepository.findById(id);
        if (!existing)
            throw new errors_1.NotFoundError("Subscriber not found.");
        await newsletter_repository_1.NewsletterRepository.delete(id);
        await newsletter_repository_1.NewsletterRepository.writeActivityLog({
            adminId,
            action: "NEWSLETTER_DELETE",
            entity: "NewsletterSubscriber",
            entityId: id,
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            oldData: { email: existing.email },
        });
    }
    // ── Admin: Export ─────────────────────────────────────────────────────────
    static async exportSubscribers(adminId, req) {
        const subscribers = await newsletter_repository_1.NewsletterRepository.findAllForExport();
        await newsletter_repository_1.NewsletterRepository.writeActivityLog({
            adminId,
            action: "NEWSLETTER_EXPORT",
            entity: "NewsletterSubscriber",
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
        });
        return subscribers;
    }
    // ── Admin: Stats ──────────────────────────────────────────────────────────
    static async getStats() {
        return newsletter_repository_1.NewsletterRepository.getStats();
    }
}
exports.NewsletterService = NewsletterService;
//# sourceMappingURL=newsletter.service.js.map