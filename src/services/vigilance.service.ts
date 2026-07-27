import { Request } from "express";
import { VigilanceImage } from "@prisma/client";
import { VigilanceRepository } from "@/repositories/vigilance.repository";
import { UploadService } from "@/services/upload.service";
import {
  CreateVigilanceImageInput,
  UpdateVigilanceImageInput,
  VigilanceQueryInput,
  ReorderVigilanceItemInput,
} from "@/types/vigilance.types";
import { NotFoundError, AppError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

const MAX_ACTIVE_VIGILANCE_IMAGES = 3;

export class VigilanceService {
  // ── Public API ────────────────────────────────────────────────────────────

  public static async getActiveImages(): Promise<VigilanceImage[]> {
    return VigilanceRepository.findActiveImages();
  }

  // ── Admin API ─────────────────────────────────────────────────────────────

  public static async getAdminImages(query: VigilanceQueryInput) {
    const { images, total } = await VigilanceRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { images, pagination: meta };
  }

  public static async getImageById(id: string): Promise<VigilanceImage> {
    const image = await VigilanceRepository.findById(id);
    if (!image) throw new NotFoundError(`Vigilance image with ID '${id}' not found`);
    return image;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createImage(
    input: CreateVigilanceImageInput,
    adminId: string,
    req: Request
  ): Promise<VigilanceImage> {
    // 1. Check max active limit
    if (input.isActive !== false) {
      const activeCount = await VigilanceRepository.countActiveImages();
      if (activeCount >= MAX_ACTIVE_VIGILANCE_IMAGES) {
        throw new AppError(
          `Cannot create image: maximum of ${MAX_ACTIVE_VIGILANCE_IMAGES} active vigilance images reached`,
          409
        );
      }
    }

    // 2. Resolve display order
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await VigilanceRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await VigilanceRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 3. Create database record
    const newImage = await VigilanceRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Activity log
    await VigilanceRepository.writeActivityLog({
      adminId,
      action: "VIGILANCE_CREATE",
      entity: "VigilanceImage",
      entityId: newImage.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newImage,
    });

    return newImage;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateImage(
    id: string,
    input: UpdateVigilanceImageInput,
    adminId: string,
    req: Request
  ): Promise<VigilanceImage> {
    const existingImage = await this.getImageById(id);

    // 1. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingImage.displayOrder
    ) {
      const oldOrder = existingImage.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await VigilanceRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await VigilanceRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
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
    const updatedImage = await VigilanceRepository.update(id, input);

    // 4. Activity log
    await VigilanceRepository.writeActivityLog({
      adminId,
      action: "VIGILANCE_UPDATE",
      entity: "VigilanceImage",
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

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateImageStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<VigilanceImage> {
    const existingImage = await this.getImageById(id);

    if (isActive && !existingImage.isActive) {
      const activeCount = await VigilanceRepository.countActiveImages(id);
      if (activeCount >= MAX_ACTIVE_VIGILANCE_IMAGES) {
        throw new AppError(
          `Cannot enable: maximum of ${MAX_ACTIVE_VIGILANCE_IMAGES} active vigilance images reached`,
          409
        );
      }
    }

    const updatedImage = await VigilanceRepository.updateStatus(id, isActive);
    const action = isActive ? "VIGILANCE_ENABLE" : "VIGILANCE_DISABLE";

    await VigilanceRepository.writeActivityLog({
      adminId,
      action,
      entity: "VigilanceImage",
      entityId: updatedImage.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingImage.isActive },
      newData: { isActive: updatedImage.isActive },
    });

    return updatedImage;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderImages(
    items: ReorderVigilanceItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getImageById(item.id);
    }

    await VigilanceRepository.reorder(items);

    await VigilanceRepository.writeActivityLog({
      adminId,
      action: "VIGILANCE_REORDER",
      entity: "VigilanceImage",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteImage(
    id: string,
    adminId: string,
    req: Request
  ): Promise<VigilanceImage> {
    const existingImage = await this.getImageById(id);

    if (existingImage.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingImage.cloudinaryId, adminId, req);
      } catch {
        // Non-fatal
      }
    }

    const deletedImage = await VigilanceRepository.delete(id);

    await VigilanceRepository.writeActivityLog({
      adminId,
      action: "VIGILANCE_DELETE",
      entity: "VigilanceImage",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingImage,
    });

    return deletedImage;
  }
}

