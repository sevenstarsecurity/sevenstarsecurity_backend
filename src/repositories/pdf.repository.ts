import prisma from "@/lib/prisma";
import { PdfDocument, Prisma } from "@prisma/client";
import {
  CreatePdfDocumentInput,
  UpdatePdfDocumentInput,
  PdfDocumentQueryInput,
  ReorderPdfDocumentInput,
} from "@/types/pdf.types";

export class PdfDocumentRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  public static async findActiveDocuments(): Promise<PdfDocument[]> {
    return prisma.pdfDocument.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<PdfDocument | null> {
    return prisma.pdfDocument.findUnique({ where: { id } });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.pdfDocument.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: PdfDocumentQueryInput
  ): Promise<{ documents: PdfDocument[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.PdfDocumentWhereInput = {};

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [documents, total] = await Promise.all([
      prisma.pdfDocument.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.pdfDocument.count({ where }),
    ]);

    return { documents, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.PdfDocumentWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.pdfDocument.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(data: CreatePdfDocumentInput): Promise<PdfDocument> {
    return prisma.pdfDocument.create({
      data: {
        title: data.title,
        description: data.description || null,
        fileUrl: data.fileUrl,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdatePdfDocumentInput
  ): Promise<PdfDocument> {
    return prisma.pdfDocument.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<PdfDocument> {
    return prisma.pdfDocument.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(
    items: ReorderPdfDocumentInput[]
  ): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.pdfDocument.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<PdfDocument> {
    return prisma.pdfDocument.delete({ where: { id } });
  }

  // ── Statistics ────────────────────────────────────────────────────────────

  public static async getStats(): Promise<{
    total: number;
    active: number;
  }> {
    const [total, active] = await Promise.all([
      prisma.pdfDocument.count(),
      prisma.pdfDocument.count({ where: { isActive: true } }),
    ]);

    return { total, active };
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
