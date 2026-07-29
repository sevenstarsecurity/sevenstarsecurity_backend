"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadershipService = void 0;
const leadership_repository_1 = require("../repositories/leadership.repository");
const upload_service_1 = require("../services/upload.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
// ── Business Rule Constants ────────────────────────────────────────────────────
const MAX_ACTIVE_LEADERS = 3;
class LeadershipService {
    // ── Public API Service ────────────────────────────────────────────────────
    /**
     * Returns all active members of the given type, ordered by displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static async getActiveMembers(type) {
        return leadership_repository_1.LeadershipRepository.findActiveMembers(type);
    }
    // ── Admin API Services ────────────────────────────────────────────────────
    static async getAdminMembers(type, query) {
        const { members, total } = await leadership_repository_1.LeadershipRepository.findManyWithPagination(type, query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { members, pagination: meta };
    }
    static async getMemberById(id) {
        const member = await leadership_repository_1.LeadershipRepository.findById(id);
        if (!member)
            throw new errors_1.NotFoundError(`Leadership member with ID '${id}' not found`);
        return member;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createLeader(input, adminId, req) {
        const type = input.type;
        // 1. Enforce maximum 3 active leaders
        if (input.isActive !== false) {
            const activeCount = await leadership_repository_1.LeadershipRepository.countActiveMembers(type);
            if (activeCount >= MAX_ACTIVE_LEADERS) {
                throw new errors_1.AppError(`Cannot create leader: maximum of ${MAX_ACTIVE_LEADERS} active ${type.toLowerCase()}s is already reached`, 409);
            }
        }
        // 2. Check for duplicate name within the same type
        const existingName = await leadership_repository_1.LeadershipRepository.findByName(type, input.name);
        if (existingName) {
            throw new errors_1.ConflictError(`A ${type.toLowerCase()} with name '${input.name}' already exists`);
        }
        // 3. Resolve displayOrder — auto-assign if not provided
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await leadership_repository_1.LeadershipRepository.shiftDisplayOrders(type, finalOrder);
        }
        else {
            const highest = await leadership_repository_1.LeadershipRepository.findHighestDisplayOrder(type);
            finalOrder = highest + 1;
        }
        // 4. Persist to database
        const newMember = await leadership_repository_1.LeadershipRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 5. Write activity log
        const action = input.type === "EXECUTIVE" ? "EXECUTIVE_CREATE" : "LEADER_CREATE";
        await leadership_repository_1.LeadershipRepository.writeActivityLog({
            adminId,
            action,
            entity: "LeadershipMember",
            entityId: newMember.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newMember,
        });
        return newMember;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateLeader(id, input, adminId, req) {
        const existingMember = await this.getMemberById(id);
        const type = existingMember.type;
        // 1. Check for duplicate name within the same type (exclude self)
        if (input.name && input.name.toLowerCase() !== existingMember.name.toLowerCase()) {
            const duplicateName = await leadership_repository_1.LeadershipRepository.findByName(type, input.name, id);
            if (duplicateName) {
                throw new errors_1.ConflictError(`A member with name '${input.name}' already exists in ${type.toLowerCase()}s`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingMember.displayOrder) {
            const oldOrder = existingMember.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await leadership_repository_1.LeadershipRepository.shiftDisplayOrders(type, newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await leadership_repository_1.LeadershipRepository.shiftDisplayOrders(type, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. If Cloudinary image changed, delete the old asset
        if (input.cloudinaryId &&
            input.cloudinaryId !== existingMember.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingMember.cloudinaryId, adminId, req);
            }
            catch {
                // Non-fatal warning
            }
        }
        // 4. Persist changes
        const updatedMember = await leadership_repository_1.LeadershipRepository.update(id, input);
        // 5. Write activity log
        const action = type === "EXECUTIVE" ? "EXECUTIVE_UPDATE" : "LEADER_UPDATE";
        await leadership_repository_1.LeadershipRepository.writeActivityLog({
            adminId,
            action,
            entity: "LeadershipMember",
            entityId: updatedMember.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingMember,
            newData: updatedMember,
        });
        return updatedMember;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateMemberStatus(id, isActive, adminId, req) {
        const existingMember = await this.getMemberById(id);
        const type = existingMember.type;
        // Guard: enabling LEADER cannot exceed the maximum active count
        if (isActive && !existingMember.isActive && type === "LEADER") {
            const activeCount = await leadership_repository_1.LeadershipRepository.countActiveMembers(type, id);
            if (activeCount >= MAX_ACTIVE_LEADERS) {
                throw new errors_1.AppError(`Cannot enable: maximum of ${MAX_ACTIVE_LEADERS} active leaders is already reached`, 409);
            }
        }
        const updatedMember = await leadership_repository_1.LeadershipRepository.updateStatus(id, isActive);
        const actionPrefix = type === "EXECUTIVE" ? "EXECUTIVE" : "LEADER";
        const action = isActive ? `${actionPrefix}_ENABLE` : `${actionPrefix}_DISABLE`;
        await leadership_repository_1.LeadershipRepository.writeActivityLog({
            adminId,
            action,
            entity: "LeadershipMember",
            entityId: updatedMember.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingMember.isActive },
            newData: { isActive: updatedMember.isActive },
        });
        return updatedMember;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderLeaders(items, adminId, req, type = "LEADER") {
        for (const item of items) {
            await this.getMemberById(item.id);
        }
        await leadership_repository_1.LeadershipRepository.reorder(items);
        const action = type === "EXECUTIVE" ? "EXECUTIVE_REORDER" : "LEADER_REORDER";
        await leadership_repository_1.LeadershipRepository.writeActivityLog({
            adminId,
            action,
            entity: "LeadershipMember",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteLeader(id, adminId, req) {
        const existingMember = await this.getMemberById(id);
        const type = existingMember.type;
        if (existingMember.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingMember.cloudinaryId, adminId, req);
            }
            catch {
                // Logged inside UploadService
            }
        }
        const deletedMember = await leadership_repository_1.LeadershipRepository.delete(id);
        const action = type === "EXECUTIVE" ? "EXECUTIVE_DELETE" : "LEADER_DELETE";
        await leadership_repository_1.LeadershipRepository.writeActivityLog({
            adminId,
            action,
            entity: "LeadershipMember",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingMember,
        });
        return deletedMember;
    }
    // ── EXECUTIVE WRAPPER METHODS ──────────────────────────────────────────────
    static async getExecutives(query) {
        return this.getAdminMembers("EXECUTIVE", query);
    }
    static async createExecutive(input, adminId, req) {
        return this.createLeader({ ...input, type: "EXECUTIVE" }, adminId, req);
    }
    static async updateExecutive(id, input, adminId, req) {
        return this.updateLeader(id, input, adminId, req);
    }
    static async deleteExecutive(id, adminId, req) {
        return this.deleteLeader(id, adminId, req);
    }
    static async reorderExecutives(items, adminId, req) {
        return this.reorderLeaders(items, adminId, req, "EXECUTIVE");
    }
}
exports.LeadershipService = LeadershipService;
//# sourceMappingURL=leadership.service.js.map