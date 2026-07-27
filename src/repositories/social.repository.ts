import prisma from "@/lib/prisma";
import { SocialMediaLink, SocialPlatform, Prisma } from "@prisma/client";
import {
  CreateSocialLinkInput,
  UpdateSocialLinkInput,
  SocialLinkQueryInput,
  ReorderSocialItemInput,
} from "@/types/social.types";

export class SocialRepository {
  // ── Public Fetch ──────────────────────────────

  public static async findActiveLinks(): Promise<SocialMediaLink[]> {
    return prisma.socialMediaLink.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────

  public static async findById(id: string): Promise<SocialMediaLink | null> {
    return prisma.socialMediaLink.findUnique({ where: { id } });
  }

  public static async findByPlatform(
    platform: SocialPlatform,
    excludeId?: string
  ): Promise<SocialMediaLink | null> {
    return prisma.socialMediaLink.findFirst({
      where: {
        platform,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findByDisplayOrder(
    order: number,
    excludeId?: string
  ): Promise<SocialMediaLink | null> {
    return prisma.socialMediaLink.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.socialMediaLink.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Filtering & Pagination ────────

  public static async findManyWithPagination(query: SocialLinkQueryInput): Promise<{
    links: SocialMediaLink[];
    total: number;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.SocialMediaLinkWhereInput = {};

    if (query.platform) {
      where.platform = query.platform;
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [links, total] = await Promise.all([
      prisma.socialMediaLink.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.socialMediaLink.count({ where }),
    ]);

    return { links, total };
  }

  // ── Display Order Shift ──────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.SocialMediaLinkWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.socialMediaLink.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────

  public static async create(data: CreateSocialLinkInput): Promise<SocialMediaLink> {
    return prisma.socialMediaLink.create({
      data: {
        platform: data.platform,
        url: data.url,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(id: string, data: UpdateSocialLinkInput): Promise<SocialMediaLink> {
    return prisma.socialMediaLink.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(id: string, isActive: boolean): Promise<SocialMediaLink> {
    return prisma.socialMediaLink.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(items: ReorderSocialItemInput[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.socialMediaLink.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<SocialMediaLink> {
    return prisma.socialMediaLink.delete({ where: { id } });
  }

  // ── Activity Log Writer ──────────────────────

  public static async writeActivityLog(data: {
    adminId?: string;
    action: string;
    entity: string;
    entityId?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    oldData?: any;
    newData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
