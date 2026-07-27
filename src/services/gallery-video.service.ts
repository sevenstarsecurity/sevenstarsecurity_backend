import { Request } from "express";
import { GalleryVideo } from "@prisma/client";
import { GalleryVideoRepository } from "@/repositories/gallery-video.repository";
import {
  CreateGalleryVideoInput,
  UpdateGalleryVideoInput,
  GalleryQueryInput,
} from "@/types/gallery.types";
import { NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class GalleryVideoService {
  // ── Public APIs ───────────────────────────────────────────────────────────

  public static async getActiveVideos(): Promise<GalleryVideo[]> {
    return GalleryVideoRepository.findActiveVideos();
  }

  // ── Admin APIs ────────────────────────────────────────────────────────────

  public static async getAdminVideos(query: GalleryQueryInput) {
    const { videos, total } = await GalleryVideoRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { videos, pagination: meta };
  }

  public static async getVideoById(id: string): Promise<GalleryVideo> {
    const video = await GalleryVideoRepository.findById(id);
    if (!video) throw new NotFoundError(`Gallery video with ID '${id}' not found`);
    return video;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createVideo(
    input: CreateGalleryVideoInput,
    adminId: string,
    req: Request
  ): Promise<GalleryVideo> {
    const newVideo = await GalleryVideoRepository.create(input);

    await GalleryVideoRepository.writeActivityLog({
      adminId,
      action: "GALLERY_VIDEO_CREATE",
      entity: "GalleryVideo",
      entityId: newVideo.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newVideo,
    });

    return newVideo;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateVideo(
    id: string,
    input: UpdateGalleryVideoInput,
    adminId: string,
    req: Request
  ): Promise<GalleryVideo> {
    const existingVideo = await this.getVideoById(id);

    const updatedVideo = await GalleryVideoRepository.update(id, input);

    await GalleryVideoRepository.writeActivityLog({
      adminId,
      action: "GALLERY_VIDEO_UPDATE",
      entity: "GalleryVideo",
      entityId: updatedVideo.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingVideo,
      newData: updatedVideo,
    });

    return updatedVideo;
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteVideo(
    id: string,
    adminId: string,
    req: Request
  ): Promise<GalleryVideo> {
    const existingVideo = await this.getVideoById(id);

    const deletedVideo = await GalleryVideoRepository.delete(id);

    await GalleryVideoRepository.writeActivityLog({
      adminId,
      action: "GALLERY_VIDEO_DELETE",
      entity: "GalleryVideo",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingVideo,
    });

    return deletedVideo;
  }
}

