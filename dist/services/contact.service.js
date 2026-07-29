"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactService = void 0;
const contact_repository_1 = require("../repositories/contact.repository");
const errors_1 = require("../errors");
class ContactService {
    // ── Public: Submit Contact Form ───────────────────────────────────────────
    static async submitContact(data, req) {
        const submission = await contact_repository_1.ContactRepository.create(data);
        await contact_repository_1.ContactRepository.writeActivityLog({
            action: "CONTACT_SUBMITTED",
            entity: "ContactSubmission",
            entityId: submission.id,
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            newData: {
                name: submission.name,
                email: submission.email,
                sector: submission.sector,
            },
        });
        return submission;
    }
    // ── Admin: List Contacts ──────────────────────────────────────────────────
    static async getAdminContacts(query) {
        const page = Math.max(1, query.page || 1);
        const limit = Math.max(1, Math.min(100, query.limit || 10));
        const { contacts, total } = await contact_repository_1.ContactRepository.findManyWithPagination(query);
        const totalPages = Math.ceil(total / limit);
        return {
            contacts,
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
    // ── Admin: Get Single Contact ─────────────────────────────────────────────
    static async getContactById(id, adminId, req) {
        const submission = await contact_repository_1.ContactRepository.findById(id);
        if (!submission)
            throw new errors_1.NotFoundError("Contact submission not found.");
        // Auto-mark as READ when admin opens it
        if (submission.status === "NEW") {
            const updated = await contact_repository_1.ContactRepository.updateStatus(id, "READ");
            await contact_repository_1.ContactRepository.writeActivityLog({
                adminId,
                action: "CONTACT_MARKED_READ",
                entity: "ContactSubmission",
                entityId: id,
                ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
                userAgent: req.headers["user-agent"] || "",
                requestMethod: req.method,
                requestUrl: req.url,
                oldData: { status: "NEW" },
                newData: { status: "READ" },
            });
            return updated;
        }
        return submission;
    }
    // ── Admin: Update Status ──────────────────────────────────────────────────
    static async updateStatus(id, status, adminId, req) {
        const existing = await contact_repository_1.ContactRepository.findById(id);
        if (!existing)
            throw new errors_1.NotFoundError("Contact submission not found.");
        const updated = await contact_repository_1.ContactRepository.updateStatus(id, status);
        await contact_repository_1.ContactRepository.writeActivityLog({
            adminId,
            action: "CONTACT_STATUS_UPDATED",
            entity: "ContactSubmission",
            entityId: id,
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            oldData: { status: existing.status },
            newData: { status },
        });
        return updated;
    }
    // ── Admin: Bulk Status Update ─────────────────────────────────────────────
    static async bulkUpdateStatus(ids, status, adminId, req) {
        const result = await contact_repository_1.ContactRepository.bulkUpdateStatus(ids, status);
        await contact_repository_1.ContactRepository.writeActivityLog({
            adminId,
            action: "CONTACT_BULK_STATUS_UPDATED",
            entity: "ContactSubmission",
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            newData: { ids, status, affectedCount: result.count },
        });
        return result;
    }
    // ── Admin: Delete ─────────────────────────────────────────────────────────
    static async deleteContact(id, adminId, req) {
        const existing = await contact_repository_1.ContactRepository.findById(id);
        if (!existing)
            throw new errors_1.NotFoundError("Contact submission not found.");
        await contact_repository_1.ContactRepository.delete(id);
        await contact_repository_1.ContactRepository.writeActivityLog({
            adminId,
            action: "CONTACT_DELETED",
            entity: "ContactSubmission",
            entityId: id,
            ipAddress: req.headers["x-forwarded-for"]?.split(",")[0] || "127.0.0.1",
            userAgent: req.headers["user-agent"] || "",
            requestMethod: req.method,
            requestUrl: req.url,
            oldData: { name: existing.name, email: existing.email },
        });
    }
    // ── Admin: Stats ──────────────────────────────────────────────────────────
    static async getStats() {
        return contact_repository_1.ContactRepository.getStats();
    }
}
exports.ContactService = ContactService;
//# sourceMappingURL=contact.service.js.map