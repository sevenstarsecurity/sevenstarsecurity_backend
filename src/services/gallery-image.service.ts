import { Request } from "express";
import { GalleryImage } from "@prisma/client";
import { GalleryImageRepository } from "@/repositories/gallery-image.repository";
import { GalleryVideoRepository } from "@/repositories/gallery-video.repository";
import { UploadService } from "@/services/upload.service";
import {
  CreateGalleryImageInput,
  UpdateGalleryImageInput,
  GalleryQueryInput,
  ReorderGalleryImageInput,
  GalleryStats,
} from "@/types/gallery.types";
import { NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class GalleryImageService {
  // ── Public APIs ───────────────────────────────────────────────────────────

  public static async getActiveImages(): Promise<GalleryImage[]> {
    return GalleryImageRepository.findActiveImages();
  }

  // ── Admin APIs ────────────────────────────────────────────────────────────

  public static async getAdminImages(query: GalleryQueryInput) {
    const { images, total } = await GalleryImageRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { images, pagination: meta };
  }

  public static async getImageById(id: string): Promise<GalleryImage> {
    const image = await GalleryImageRepository.findById(id);
    if (!image) throw new NotFoundError(`Gallery image with ID '${id}' not found`);
    return image;
  }

  // ── Create Single ─────────────────────────────────────────────────────────

  public static async createImage(
    input: CreateGalleryImageInput,
    adminId: string,
    req: Request
  ): Promise<GalleryImage> {
    // 1. Resolve display order
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await GalleryImageRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await GalleryImageRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 2. Save database record
    const newImage = await GalleryImageRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 3. Activity log
    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_CREATE",
      entity: "GalleryImage",
      entityId: newImage.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newImage,
    });

    return newImage;
  }

  // ── Bulk Upload ───────────────────────────────────────────────────────────

  public static async createBulkImages(
    imagesInput: CreateGalleryImageInput[],
    adminId: string,
    req: Request
  ): Promise<GalleryImage[]> {
    let highest = await GalleryImageRepository.findHighestDisplayOrder();

    const preparedImages = imagesInput.map((img) => {
      if (img.displayOrder === undefined) {
        highest += 1;
        return { ...img, displayOrder: highest };
      }
      return img;
    });

    const newImages = await GalleryImageRepository.createMany(preparedImages);

    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_BULK_UPLOAD",
      entity: "GalleryImage",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { count: newImages.length, ids: newImages.map((i) => i.id) },
    });

    return newImages;
  }

  // ── Update & Image Replacement ────────────────────────────────────────────

  public static async updateImage(
    id: string,
    input: UpdateGalleryImageInput,
    adminId: string,
    req: Request
  ): Promise<GalleryImage> {
    const existingImage = await this.getImageById(id);

    // 1. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingImage.displayOrder
    ) {
      const oldOrder = existingImage.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await GalleryImageRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await GalleryImageRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 2. If Cloudinary image changed, delete old image asset
    if (
      input.cloudinaryId &&
      input.cloudinaryId !== existingImage.cloudinaryId
    ) {
      try {
        await UploadService.deleteImage(existingImage.cloudinaryId, adminId, req);
      } catch {
        // Non-fatal warning
      }
    }

    // 3. Update database
    const updatedImage = await GalleryImageRepository.update(id, input);

    // 4. Activity log
    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_UPDATE",
      entity: "GalleryImage",
      entityId: updatedImage.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingImage,
      newData: updatedImage,
    });

    return updatedImage;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderImages(
    items: ReorderGalleryImageInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getImageById(item.id);
    }

    await GalleryImageRepository.reorder(items);

    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_REORDER",
      entity: "GalleryImage",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Single Delete ─────────────────────────────────────────────────────────

  public static async deleteImage(
    id: string,
    adminId: string,
    req: Request
  ): Promise<GalleryImage> {
    const existingImage = await this.getImageById(id);

    if (existingImage.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingImage.cloudinaryId, adminId, req);
      } catch {
        // Non-fatal
      }
    }

    const deletedImage = await GalleryImageRepository.delete(id);

    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_DELETE",
      entity: "GalleryImage",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingImage,
    });

    return deletedImage;
  }

  // ── Bulk Delete ───────────────────────────────────────────────────────────

  public static async deleteBulkImages(
    ids: string[],
    adminId: string,
    req: Request
  ): Promise<{ deletedCount: number }> {
    const existingImages = await GalleryImageRepository.findByIds(ids);
    if (existingImages.length === 0) {
      throw new NotFoundError("None of the provided image IDs were found");
    }

    // Delete Cloudinary assets asynchronously
    for (const img of existingImages) {
      if (img.cloudinaryId) {
        try {
          await UploadService.deleteImage(img.cloudinaryId, adminId, req);
        } catch {
          // Ignore individual Cloudinary delete failures during bulk operation
        }
      }
    }

    const foundIds = existingImages.map((img) => img.id);
    const deleteResult = await GalleryImageRepository.deleteManyInTransaction(foundIds);

    await GalleryImageRepository.writeActivityLog({
      adminId,
      action: "GALLERY_IMAGE_BULK_DELETE",
      entity: "GalleryImage",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { deletedCount: deleteResult.count, ids: foundIds },
    });

    return { deletedCount: deleteResult.count };
  }

  // ── Statistics Aggregator ─────────────────────────────────────────────────

  public static async getGalleryStats(): Promise<GalleryStats> {
    const [imageStats, videoStats] = await Promise.all([
      GalleryImageRepository.getImageStats(),
      GalleryVideoRepository.getVideoStats(),
    ]);

    // Calculate newest & oldest dates across images and videos
    const dates = [
      imageStats.newest,
      imageStats.oldest,
      videoStats.newest,
      videoStats.oldest,
    ].filter((d): d is Date => d !== null);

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

