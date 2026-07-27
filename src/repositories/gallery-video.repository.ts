import prisma from "@/lib/prisma";
import { GalleryVideo, Prisma } from "@prisma/client";
import {
  CreateGalleryVideoInput,
  UpdateGalleryVideoInput,
  GalleryQueryInput,
} from "@/types/gallery.types";

export class GalleryVideoRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  public static async findActiveVideos(): Promise<GalleryVideo[]> {
    return prisma.galleryVideo.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<GalleryVideo | null> {
    return prisma.galleryVideo.findUnique({ where: { id } });
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: GalleryQueryInput
  ): Promise<{ videos: GalleryVideo[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.GalleryVideoWhereInput = {};

    if (query.search) {
      where.title = { contains: query.search, mode: "insensitive" };
    }

    const [videos, total] = await Promise.all([
      prisma.galleryVideo.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.galleryVideo.count({ where }),
    ]);

    return { videos, total };
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    data: CreateGalleryVideoInput
  ): Promise<GalleryVideo> {
    return prisma.galleryVideo.create({
      data: {
        youtubeUrl: data.youtubeUrl,
        title: data.title,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateGalleryVideoInput
  ): Promise<GalleryVideo> {
    return prisma.galleryVideo.update({
      where: { id },
      data,
    });
  }

  public static async delete(id: string): Promise<GalleryVideo> {
    return prisma.galleryVideo.delete({ where: { id } });
  }

  // ── Statistics Aggregation ────────────────────────────────────────────────

  public static async getVideoStats(): Promise<{
    count: number;
    newest: Date | null;
    oldest: Date | null;
  }> {
    const [count, newestItem, oldestItem] = await Promise.all([
      prisma.galleryVideo.count(),
      prisma.galleryVideo.findFirst({
        orderBy: { createdAt: "desc" },
        select: { createdAt: true },
      }),
      prisma.galleryVideo.findFirst({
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
