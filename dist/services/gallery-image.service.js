"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryImageService = void 0;
const gallery_image_repository_1 = require("../repositories/gallery-image.repository");
const gallery_video_repository_1 = require("../repositories/gallery-video.repository");
const upload_service_1 = require("../services/upload.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class GalleryImageService {
    // ── Public APIs ───────────────────────────────────────────────────────────
    static async getActiveImages() {
        return gallery_image_repository_1.GalleryImageRepository.findActiveImages();
    }
    // ── Admin APIs ────────────────────────────────────────────────────────────
    static async getAdminImages(query) {
        const { images, total } = await gallery_image_repository_1.GalleryImageRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { images, pagination: meta };
    }
    static async getImageById(id) {
        const image = await gallery_image_repository_1.GalleryImageRepository.findById(id);
        if (!image)
            throw new errors_1.NotFoundError(`Gallery image with ID '${id}' not found`);
        return image;
    }
    // ── Create Single ─────────────────────────────────────────────────────────
    static async createImage(input, adminId, req) {
        // 1. Resolve display order
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await gallery_image_repository_1.GalleryImageRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await gallery_image_repository_1.GalleryImageRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 2. Save database record
        const newImage = await gallery_image_repository_1.GalleryImageRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 3. Activity log
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_CREATE",
            entity: "GalleryImage",
            entityId: newImage.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newImage,
        });
        return newImage;
    }
    // ── Bulk Upload ───────────────────────────────────────────────────────────
    static async createBulkImages(imagesInput, adminId, req) {
        let highest = await gallery_image_repository_1.GalleryImageRepository.findHighestDisplayOrder();
        const preparedImages = imagesInput.map((img) => {
            if (img.displayOrder === undefined) {
                highest += 1;
                return { ...img, displayOrder: highest };
            }
            return img;
        });
        const newImages = await gallery_image_repository_1.GalleryImageRepository.createMany(preparedImages);
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_BULK_UPLOAD",
            entity: "GalleryImage",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { count: newImages.length, ids: newImages.map((i) => i.id) },
        });
        return newImages;
    }
    // ── Update & Image Replacement ────────────────────────────────────────────
    static async updateImage(id, input, adminId, req) {
        const existingImage = await this.getImageById(id);
        // 1. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingImage.displayOrder) {
            const oldOrder = existingImage.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await gallery_image_repository_1.GalleryImageRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await gallery_image_repository_1.GalleryImageRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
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
        const updatedImage = await gallery_image_repository_1.GalleryImageRepository.update(id, input);
        // 4. Activity log
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_UPDATE",
            entity: "GalleryImage",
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
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderImages(items, adminId, req) {
        for (const item of items) {
            await this.getImageById(item.id);
        }
        await gallery_image_repository_1.GalleryImageRepository.reorder(items);
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_REORDER",
            entity: "GalleryImage",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Single Delete ─────────────────────────────────────────────────────────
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
        const deletedImage = await gallery_image_repository_1.GalleryImageRepository.delete(id);
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_DELETE",
            entity: "GalleryImage",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingImage,
        });
        return deletedImage;
    }
    // ── Bulk Delete ───────────────────────────────────────────────────────────
    static async deleteBulkImages(ids, adminId, req) {
        const existingImages = await gallery_image_repository_1.GalleryImageRepository.findByIds(ids);
        if (existingImages.length === 0) {
            throw new errors_1.NotFoundError("None of the provided image IDs were found");
        }
        // Delete Cloudinary assets asynchronously
        for (const img of existingImages) {
            if (img.cloudinaryId) {
                try {
                    await upload_service_1.UploadService.deleteImage(img.cloudinaryId, adminId, req);
                }
                catch {
                    // Ignore individual Cloudinary delete failures during bulk operation
                }
            }
        }
        const foundIds = existingImages.map((img) => img.id);
        const deleteResult = await gallery_image_repository_1.GalleryImageRepository.deleteManyInTransaction(foundIds);
        await gallery_image_repository_1.GalleryImageRepository.writeActivityLog({
            adminId,
            action: "GALLERY_IMAGE_BULK_DELETE",
            entity: "GalleryImage",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { deletedCount: deleteResult.count, ids: foundIds },
        });
        return { deletedCount: deleteResult.count };
    }
    // ── Statistics Aggregator ─────────────────────────────────────────────────
    static async getGalleryStats() {
        const [imageStats, videoStats] = await Promise.all([
            gallery_image_repository_1.GalleryImageRepository.getImageStats(),
            gallery_video_repository_1.GalleryVideoRepository.getVideoStats(),
        ]);
        // Calculate newest & oldest dates across images and videos
        const dates = [
            imageStats.newest,
            imageStats.oldest,
            videoStats.newest,
            videoStats.oldest,
        ].filter((d) => d !== null);
        const newestUpload = dates.length > 0 ? new Date(Math.max(...dates.map((d) => d.getTime()))) : null;
        const oldestUpload = dates.length > 0 ? new Date(Math.min(...dates.map((d) => d.getTime()))) : null;
        return {
            totalImages: imageStats.count,
            totalVideos: videoStats.count,
            cloudinaryStorageUsed: `${imageStats.count} assets tracked`,
            newestUpload,
            oldestUpload,
        };
    }
}
exports.GalleryImageService = GalleryImageService;
//# sourceMappingURL=gallery-image.service.js.map