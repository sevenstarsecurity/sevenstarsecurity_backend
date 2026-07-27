import prisma from "@/lib/prisma";
import { GalleryImage, Prisma } from "@prisma/client";
import {
  CreateGalleryImageInput,
  UpdateGalleryImageInput,
  GalleryQueryInput,
  ReorderGalleryImageInput,
} from "@/types/gallery.types";

export class GalleryImageRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  public static async findActiveImages(): Promise<GalleryImage[]> {
    return prisma.galleryImage.findMany({
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<GalleryImage | null> {
    return prisma.galleryImage.findUnique({ where: { id } });
  }

  public static async findByIds(ids: string[]): Promise<GalleryImage[]> {
    return prisma.galleryImage.findMany({
      where: { id: { in: ids } },
    });
  }

  public static async findByDisplayOrder(
    order: number,
    excludeId?: string
  ): Promise<GalleryImage | null> {
    return prisma.galleryImage.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.galleryImage.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: GalleryQueryInput
  ): Promise<{ images: GalleryImage[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.GalleryImageWhereInput = {};

    if (query.search) {
      where.caption = { contains: query.search, mode: "insensitive" };
    }

    const [images, total] = await Promise.all([
      prisma.galleryImage.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.galleryImage.count({ where }),
    ]);

    return { images, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.GalleryImageWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.galleryImage.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    data: CreateGalleryImageInput
  ): Promise<GalleryImage> {
    return prisma.galleryImage.create({
      data: {
        imageUrl: data.imageUrl,
        cloudinaryId: data.cloudinaryId,
        caption: data.caption || null,
        displayOrder: data.displayOrder ?? 0,
      },
    });
  }

  public static async createMany(
    imagesData: CreateGalleryImageInput[]
  ): Promise<GalleryImage[]> {
    return prisma.$transaction(
      imagesData.map((img) =>
        prisma.galleryImage.create({
          data: {
            imageUrl: img.imageUrl,
            cloudinaryId: img.cloudinaryId,
            caption: img.caption || null,
            displayOrder: img.displayOrder ?? 0,
          },
        })
      )
    );
  }

  public static async update(
    id: string,
    data: UpdateGalleryImageInput
  ): Promise<GalleryImage> {
    return prisma.galleryImage.update({
      where: { id },
      data,
    });
  }

  public static async reorder(
    items: ReorderGalleryImageInput[]
  ): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.galleryImage.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<GalleryImage> {
    return prisma.galleryImage.delete({ where: { id } });
  }

  public static async deleteManyInTransaction(
    ids: string[]
  ): Promise<Prisma.BatchPayload> {
    return prisma.galleryImage.deleteMany({
      where: { id: { in: ids } },
    });
  }

  // ── Statistics Aggregation ────────────────────────────────────────────────

  public static async getImageStats(): Promise<{
    count: number;
    newest: Date | null;
    oldest: Date | null;
  }> {
    const [count, newestItem, oldestItem] = await Promise.all([
      prisma.galleryImage.count(),
      prisma.galleryImage.findFirst({
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      prisma.galleryImage.findFirst({
        orderBy: { createdAt: "asc" },
        select: { createdAt: true },
      }),
    ]);

    return {
      count,
      newest: newestItem?.createdAt ?? null,
      oldest: oldestItem?.createdAt ?? null,
    };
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
