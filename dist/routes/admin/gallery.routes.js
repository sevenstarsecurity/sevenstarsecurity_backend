"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const upload_1 = require("../../middleware/upload");
const gallery_image_service_1 = require("../../services/gallery-image.service");
const gallery_video_service_1 = require("../../services/gallery-video.service");
const upload_service_1 = require("../../services/upload.service");
const validation_1 = require("../../validation");
const gallery_validation_1 = require("../../validations/gallery.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/stats", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const stats = await gallery_image_service_1.GalleryImageService.getGalleryStats();
    return response_helper_1.ResponseHelper.success(stats, "Stats retrieved");
}));
router.get("/images", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, gallery_validation_1.galleryQuerySchema);
    const result = await gallery_image_service_1.GalleryImageService.getAdminImages(q);
    return response_helper_1.ResponseHelper.pagination(result.images, result.pagination, "Images retrieved");
}));
router.post("/images", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "gallery", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, gallery_validation_1.createGalleryImageSchema);
    const image = await gallery_image_service_1.GalleryImageService.createImage(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(image, "Image created");
}));
router.post("/images/bulk", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const images = await gallery_image_service_1.GalleryImageService.createBulkImages(req.body.images, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(images, "Images created");
}));
router.post("/images/bulk-delete", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await gallery_image_service_1.GalleryImageService.deleteBulkImages(req.body.ids, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Images deleted");
}));
router.put("/images/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await gallery_image_service_1.GalleryImageService.reorderImages(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Images reordered");
}));
router.get("/images/stats", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const stats = await gallery_image_service_1.GalleryImageService.getGalleryStats();
    return response_helper_1.ResponseHelper.success(stats, "Stats retrieved");
}));
router.get("/images/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const image = await gallery_image_service_1.GalleryImageService.getImageById(req.params.id);
    return response_helper_1.ResponseHelper.success(image, "Image retrieved");
}));
router.put("/images/:id", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "gallery", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, gallery_validation_1.updateGalleryImageSchema);
    const image = await gallery_image_service_1.GalleryImageService.updateImage(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(image, "Image updated");
}));
router.delete("/images/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await gallery_image_service_1.GalleryImageService.deleteImage(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Image deleted");
}));
router.get("/videos", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, gallery_validation_1.galleryQuerySchema);
    const result = await gallery_video_service_1.GalleryVideoService.getAdminVideos(q);
    return response_helper_1.ResponseHelper.pagination(result.videos, result.pagination, "Videos retrieved");
}));
router.post("/videos", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, gallery_validation_1.createGalleryVideoSchema);
    const video = await gallery_video_service_1.GalleryVideoService.createVideo(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(video, "Video created");
}));
router.get("/videos/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const video = await gallery_video_service_1.GalleryVideoService.getVideoById(req.params.id);
    return response_helper_1.ResponseHelper.success(video, "Video retrieved");
}));
router.put("/videos/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, gallery_validation_1.updateGalleryVideoSchema);
    const video = await gallery_video_service_1.GalleryVideoService.updateVideo(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(video, "Video updated");
}));
router.delete("/videos/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await gallery_video_service_1.GalleryVideoService.deleteVideo(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Video deleted");
}));
//# sourceMappingURL=gallery.routes.js.map