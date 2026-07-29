"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const gallery_image_service_1 = require("../../services/gallery-image.service");
const gallery_video_service_1 = require("../../services/gallery-video.service");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const images = await gallery_image_service_1.GalleryImageService.getActiveImages();
    return response_helper_1.ResponseHelper.success(images, "Gallery images retrieved");
}));
router.get("/videos", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const videos = await gallery_video_service_1.GalleryVideoService.getActiveVideos();
    return response_helper_1.ResponseHelper.success(videos, "Gallery videos retrieved");
}));
//# sourceMappingURL=gallery.routes.js.map