import { Request } from "express";
import { SocialMediaLink } from "@prisma/client";
import { SocialRepository } from "@/repositories/social.repository";
import {
  CreateSocialLinkInput,
  UpdateSocialLinkInput,
  SocialLinkQueryInput,
  ReorderSocialItemInput,
} from "@/types/social.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class SocialService {
  // ── Public API Service ───────────────────────

  public static async getActiveLinks(): Promise<SocialMediaLink[]> {
    return SocialRepository.findActiveLinks();
  }

  // ── Admin API Services ───────────────────────

  public static async getAdminLinks(query: SocialLinkQueryInput) {
    const { links, total } = await SocialRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { links, pagination: meta };
  }

  public static async getLinkById(id: string): Promise<SocialMediaLink> {
    const link = await SocialRepository.findById(id);
    if (!link) throw new NotFoundError(`Social media link with ID '${id}' not found`);
    return link;
  }

  public static async createLink(
    input: CreateSocialLinkInput,
    adminId: string,
    req: Request
  ): Promise<SocialMediaLink> {
    // 1. Check duplicate platform (only 1 record allowed per platform)
    const existingPlatform = await SocialRepository.findByPlatform(input.platform);
    if (existingPlatform) {
      throw new ConflictError(`Social media link for platform '${input.platform}' already exists`);
    }

    // 2. Resolve display order
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await SocialRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await SocialRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 3. Create record
    const newLink = await SocialRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Activity log
    await SocialRepository.writeActivityLog({
      adminId,
      action: "SOCIAL_CREATE",
      entity: "SocialMediaLink",
      entityId: newLink.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newLink,
    });

    return newLink;
  }

  public static async updateLink(
    id: string,
    input: UpdateSocialLinkInput,
    adminId: string,
    req: Request
  ): Promise<SocialMediaLink> {
    const existingLink = await this.getLinkById(id);

    // 1. Check duplicate platform if changing
    if (input.platform && input.platform !== existingLink.platform) {
      const duplicatePlatform = await SocialRepository.findByPlatform(input.platform, id);
      if (duplicatePlatform) {
        throw new ConflictError(`Social media link for platform '${input.platform}' already exists`);
      }
    }

    // 2. Shift display orders if changing
    if (input.displayOrder !== undefined && input.displayOrder !== existingLink.displayOrder) {
      const oldOrder = existingLink.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await SocialRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await SocialRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. Update database
    const updatedLink = await SocialRepository.update(id, input);

    // 4. Activity log
    await SocialRepository.writeActivityLog({
      adminId,
      action: "SOCIAL_UPDATE",
      entity: "SocialMediaLink",
      entityId: updatedLink.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingLink,
      newData: updatedLink,
    });

    return updatedLink;
  }

  public static async updateLinkStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<SocialMediaLink> {
    const existingLink = await this.getLinkById(id);

    const updatedLink = await SocialRepository.updateStatus(id, isActive);
    const action = isActive ? "SOCIAL_ENABLE" : "SOCIAL_DISABLE";

    await SocialRepository.writeActivityLog({
      adminId,
      action,
      entity: "SocialMediaLink",
      entityId: updatedLink.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingLink.isActive },
      newData: { isActive: updatedLink.isActive },
    });

    return updatedLink;
  }

  public static async reorderLinks(
    items: ReorderSocialItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    // Validate all IDs exist first
    for (const item of items) {
      await this.getLinkById(item.id);
    }

    await SocialRepository.reorder(items);

    await SocialRepository.writeActivityLog({
      adminId,
      action: "SOCIAL_REORDER",
      entity: "SocialMediaLink",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  public static async deleteLink(
    id: string,
    adminId: string,
    req: Request
  ): Promise<SocialMediaLink> {
    const existingLink = await this.getLinkById(id);

    const deletedLink = await SocialRepository.delete(id);

    await SocialRepository.writeActivityLog({
      adminId,
      action: "SOCIAL_DELETE",
      entity: "SocialMediaLink",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingLink,
    });

    return deletedLink;
  }
}

