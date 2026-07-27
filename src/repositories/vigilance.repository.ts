import prisma from "@/lib/prisma";
import { VigilanceImage, Prisma } from "@prisma/client";
import {
  CreateVigilanceImageInput,
  UpdateVigilanceImageInput,
  VigilanceQueryInput,
  ReorderVigilanceItemInput,
} from "@/types/vigilance.types";

export class VigilanceRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  /**
   * Returns all active vigilance images ordered by displayOrder ASC.
   */
  public static async findActiveImages(): Promise<VigilanceImage[]> {
    return prisma.vigilanceImage.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<VigilanceImage | null> {
    return prisma.vigilanceImage.findUnique({ where: { id } });
  }

  public static async findByDisplayOrder(
    order: number,
    excludeId?: string
  ): Promise<VigilanceImage | null> {
    return prisma.vigilanceImage.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.vigilanceImage.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  public static async countActiveImages(excludeId?: string): Promise<number> {
    return prisma.vigilanceImage.count({
      where: {
        isActive: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: VigilanceQueryInput
  ): Promise<{ images: VigilanceImage[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.VigilanceImageWhereInput = {};

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [images, total] = await Promise.all([
      prisma.vigilanceImage.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.vigilanceImage.count({ where }),
    ]);

    return { images, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.VigilanceImageWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.vigilanceImage.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    data: CreateVigilanceImageInput
  ): Promise<VigilanceImage> {
    return prisma.vigilanceImage.create({
      data: {
        imageUrl: data.imageUrl,
        cloudinaryId: data.cloudinaryId,
        caption: data.caption || null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateVigilanceImageInput
  ): Promise<VigilanceImage> {
    return prisma.vigilanceImage.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<VigilanceImage> {
    return prisma.vigilanceImage.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(
    items: ReorderVigilanceItemInput[]
  ): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.vigilanceImage.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<VigilanceImage> {
    return prisma.vigilanceImage.delete({ where: { id } });
  }

  // ── Activity Log Writer ───────────────────────────────────────────────────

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
