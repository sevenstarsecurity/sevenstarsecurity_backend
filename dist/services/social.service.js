"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocialService = void 0;
const social_repository_1 = require("../repositories/social.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class SocialService {
    // ── Public API Service ───────────────────────
    static async getActiveLinks() {
        return social_repository_1.SocialRepository.findActiveLinks();
    }
    // ── Admin API Services ───────────────────────
    static async getAdminLinks(query) {
        const { links, total } = await social_repository_1.SocialRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { links, pagination: meta };
    }
    static async getLinkById(id) {
        const link = await social_repository_1.SocialRepository.findById(id);
        if (!link)
            throw new errors_1.NotFoundError(`Social media link with ID '${id}' not found`);
        return link;
    }
    static async createLink(input, adminId, req) {
        // 1. Check duplicate platform (only 1 record allowed per platform)
        const existingPlatform = await social_repository_1.SocialRepository.findByPlatform(input.platform);
        if (existingPlatform) {
            throw new errors_1.ConflictError(`Social media link for platform '${input.platform}' already exists`);
        }
        // 2. Resolve display order
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await social_repository_1.SocialRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await social_repository_1.SocialRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 3. Create record
        const newLink = await social_repository_1.SocialRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Activity log
        await social_repository_1.SocialRepository.writeActivityLog({
            adminId,
            action: "SOCIAL_CREATE",
            entity: "SocialMediaLink",
            entityId: newLink.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newLink,
        });
        return newLink;
    }
    static async updateLink(id, input, adminId, req) {
        const existingLink = await this.getLinkById(id);
        // 1. Check duplicate platform if changing
        if (input.platform && input.platform !== existingLink.platform) {
            const duplicatePlatform = await social_repository_1.SocialRepository.findByPlatform(input.platform, id);
            if (duplicatePlatform) {
                throw new errors_1.ConflictError(`Social media link for platform '${input.platform}' already exists`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined && input.displayOrder !== existingLink.displayOrder) {
            const oldOrder = existingLink.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await social_repository_1.SocialRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await social_repository_1.SocialRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. Update database
        const updatedLink = await social_repository_1.SocialRepository.update(id, input);
        // 4. Activity log
        await social_repository_1.SocialRepository.writeActivityLog({
            adminId,
            action: "SOCIAL_UPDATE",
            entity: "SocialMediaLink",
            entityId: updatedLink.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingLink,
            newData: updatedLink,
        });
        return updatedLink;
    }
    static async updateLinkStatus(id, isActive, adminId, req) {
        const existingLink = await this.getLinkById(id);
        const updatedLink = await social_repository_1.SocialRepository.updateStatus(id, isActive);
        const action = isActive ? "SOCIAL_ENABLE" : "SOCIAL_DISABLE";
        await social_repository_1.SocialRepository.writeActivityLog({
            adminId,
            action,
            entity: "SocialMediaLink",
            entityId: updatedLink.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingLink.isActive },
            newData: { isActive: updatedLink.isActive },
        });
        return updatedLink;
    }
    static async reorderLinks(items, adminId, req) {
        // Validate all IDs exist first
        for (const item of items) {
            await this.getLinkById(item.id);
        }
        await social_repository_1.SocialRepository.reorder(items);
        await social_repository_1.SocialRepository.writeActivityLog({
            adminId,
            action: "SOCIAL_REORDER",
            entity: "SocialMediaLink",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    static async deleteLink(id, adminId, req) {
        const existingLink = await this.getLinkById(id);
        const deletedLink = await social_repository_1.SocialRepository.delete(id);
        await social_repository_1.SocialRepository.writeActivityLog({
            adminId,
            action: "SOCIAL_DELETE",
            entity: "SocialMediaLink",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingLink,
        });
        return deletedLink;
    }
}
exports.SocialService = SocialService;
//# sourceMappingURL=social.service.js.map