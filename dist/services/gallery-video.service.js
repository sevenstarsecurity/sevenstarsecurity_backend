"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GalleryVideoService = void 0;
const gallery_video_repository_1 = require("../repositories/gallery-video.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class GalleryVideoService {
    // ── Public APIs ───────────────────────────────────────────────────────────
    static async getActiveVideos() {
        return gallery_video_repository_1.GalleryVideoRepository.findActiveVideos();
    }
    // ── Admin APIs ────────────────────────────────────────────────────────────
    static async getAdminVideos(query) {
        const { videos, total } = await gallery_video_repository_1.GalleryVideoRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { videos, pagination: meta };
    }
    static async getVideoById(id) {
        const video = await gallery_video_repository_1.GalleryVideoRepository.findById(id);
        if (!video)
            throw new errors_1.NotFoundError(`Gallery video with ID '${id}' not found`);
        return video;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createVideo(input, adminId, req) {
        const newVideo = await gallery_video_repository_1.GalleryVideoRepository.create(input);
        await gallery_video_repository_1.GalleryVideoRepository.writeActivityLog({
            adminId,
            action: "GALLERY_VIDEO_CREATE",
            entity: "GalleryVideo",
            entityId: newVideo.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newVideo,
        });
        return newVideo;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateVideo(id, input, adminId, req) {
        const existingVideo = await this.getVideoById(id);
        const updatedVideo = await gallery_video_repository_1.GalleryVideoRepository.update(id, input);
        await gallery_video_repository_1.GalleryVideoRepository.writeActivityLog({
            adminId,
            action: "GALLERY_VIDEO_UPDATE",
            entity: "GalleryVideo",
            entityId: updatedVideo.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingVideo,
            newData: updatedVideo,
        });
        return updatedVideo;
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteVideo(id, adminId, req) {
        const existingVideo = await this.getVideoById(id);
        const deletedVideo = await gallery_video_repository_1.GalleryVideoRepository.delete(id);
        await gallery_video_repository_1.GalleryVideoRepository.writeActivityLog({
            adminId,
            action: "GALLERY_VIDEO_DELETE",
            entity: "GalleryVideo",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingVideo,
        });
        return deletedVideo;
    }
}
exports.GalleryVideoService = GalleryVideoService;
//# sourceMappingURL=gallery-video.service.js.map