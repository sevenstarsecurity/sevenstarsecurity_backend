"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VigilanceService = void 0;
const vigilance_repository_1 = require("../repositories/vigilance.repository");
const upload_service_1 = require("../services/upload.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
const MAX_ACTIVE_VIGILANCE_IMAGES = 3;
class VigilanceService {
    // ── Public API ────────────────────────────────────────────────────────────
    static async getActiveImages() {
        return vigilance_repository_1.VigilanceRepository.findActiveImages();
    }
    // ── Admin API ─────────────────────────────────────────────────────────────
    static async getAdminImages(query) {
        const { images, total } = await vigilance_repository_1.VigilanceRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { images, pagination: meta };
    }
    static async getImageById(id) {
        const image = await vigilance_repository_1.VigilanceRepository.findById(id);
        if (!image)
            throw new errors_1.NotFoundError(`Vigilance image with ID '${id}' not found`);
        return image;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createImage(input, adminId, req) {
        // 1. Check max active limit
        if (input.isActive !== false) {
            const activeCount = await vigilance_repository_1.VigilanceRepository.countActiveImages();
            if (activeCount >= MAX_ACTIVE_VIGILANCE_IMAGES) {
                throw new errors_1.AppError(`Cannot create image: maximum of ${MAX_ACTIVE_VIGILANCE_IMAGES} active vigilance images reached`, 409);
            }
        }
        // 2. Resolve display order
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await vigilance_repository_1.VigilanceRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await vigilance_repository_1.VigilanceRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 3. Create database record
        const newImage = await vigilance_repository_1.VigilanceRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Activity log
        await vigilance_repository_1.VigilanceRepository.writeActivityLog({
            adminId,
            action: "VIGILANCE_CREATE",
            entity: "VigilanceImage",
            entityId: newImage.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newImage,
        });
        return newImage;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateImage(id, input, adminId, req) {
        const existingImage = await this.getImageById(id);
        // 1. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingImage.displayOrder) {
            const oldOrder = existingImage.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await vigilance_repository_1.VigilanceRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await vigilance_repository_1.VigilanceRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 2. If Cloudinary image changed, delete old image asset
        if (input.cloudinaryId &&
            input.cloudinaryId !== existingImage.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingImage.cloudinaryId, adminId, req);
            }
            catch {
                // Non-fatal warning
            }
        }
        // 3. Update database
        const updatedImage = await vigilance_repository_1.VigilanceRepository.update(id, input);
        // 4. Activity log
        await vigilance_repository_1.VigilanceRepository.writeActivityLog({
            adminId,
            action: "VIGILANCE_UPDATE",
            entity: "VigilanceImage",
            entityId: updatedImage.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingImage,
            newData: updatedImage,
        });
        return updatedImage;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateImageStatus(id, isActive, adminId, req) {
        const existingImage = await this.getImageById(id);
        if (isActive && !existingImage.isActive) {
            const activeCount = await vigilance_repository_1.VigilanceRepository.countActiveImages(id);
            if (activeCount >= MAX_ACTIVE_VIGILANCE_IMAGES) {
                throw new errors_1.AppError(`Cannot enable: maximum of ${MAX_ACTIVE_VIGILANCE_IMAGES} active vigilance images reached`, 409);
            }
        }
        const updatedImage = await vigilance_repository_1.VigilanceRepository.updateStatus(id, isActive);
        const action = isActive ? "VIGILANCE_ENABLE" : "VIGILANCE_DISABLE";
        await vigilance_repository_1.VigilanceRepository.writeActivityLog({
            adminId,
            action,
            entity: "VigilanceImage",
            entityId: updatedImage.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingImage.isActive },
            newData: { isActive: updatedImage.isActive },
        });
        return updatedImage;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderImages(items, adminId, req) {
        for (const item of items) {
            await this.getImageById(item.id);
        }
        await vigilance_repository_1.VigilanceRepository.reorder(items);
        await vigilance_repository_1.VigilanceRepository.writeActivityLog({
            adminId,
            action: "VIGILANCE_REORDER",
            entity: "VigilanceImage",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteImage(id, adminId, req) {
        const existingImage = await this.getImageById(id);
        if (existingImage.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingImage.cloudinaryId, adminId, req);
            }
            catch {
                // Non-fatal
            }
        }
        const deletedImage = await vigilance_repository_1.VigilanceRepository.delete(id);
        await vigilance_repository_1.VigilanceRepository.writeActivityLog({
            adminId,
            action: "VIGILANCE_DELETE",
            entity: "VigilanceImage",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingImage,
        });
        return deletedImage;
    }
}
exports.VigilanceService = VigilanceService;
//# sourceMappingURL=vigilance.service.js.map