import prisma from "@/lib/prisma";
import { ContactSubmission, ContactStatus, Prisma } from "@prisma/client";
import {
  CreateContactInput,
  ContactQueryInput,
} from "@/types/communication.types";

export class ContactRepository {
  // ── Finders ───────────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<ContactSubmission | null> {
    return prisma.contactSubmission.findUnique({ where: { id } });
  }

  // ── Query with Search, Filtering & Pagination ─────────────────────────────

  public static async findManyWithPagination(
    query: ContactQueryInput
  ): Promise<{ contacts: ContactSubmission[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.ContactSubmissionWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
        { phone: { contains: query.search, mode: "insensitive" } },
        { details: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.sector) {
      where.sector = query.sector;
    }

    if (query.status && query.status !== "all") {
      where.status = query.status;
    }

    if (query.startDate || query.endDate) {
      where.createdAt = {};
      if (query.startDate) {
        where.createdAt.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.createdAt.lte = new Date(query.endDate);
      }
    }

    const [contacts, total] = await Promise.all([
      prisma.contactSubmission.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.contactSubmission.count({ where }),
    ]);

    return { contacts, total };
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    data: CreateContactInput
  ): Promise<ContactSubmission> {
    return prisma.contactSubmission.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        phone: data.phone,
        sector: data.sector,
        details: data.details,
        status: "NEW",
      },
    });
  }

  public static async updateStatus(
    id: string,
    status: ContactStatus
  ): Promise<ContactSubmission> {
    return prisma.contactSubmission.update({
      where: { id },
      data: { status },
    });
  }

  public static async bulkUpdateStatus(
    ids: string[],
    status: ContactStatus
  ): Promise<Prisma.BatchPayload> {
    return prisma.contactSubmission.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });
  }

  public static async delete(id: string): Promise<ContactSubmission> {
    return prisma.contactSubmission.delete({ where: { id } });
  }

  // ── Statistics Aggregation ────────────────────────────────────────────────

  public static async getStats(): Promise<{
    totalContacts: number;
    newContacts: number;
    readContacts: number;
    archivedContacts: number;
    mostSelectedSector: string | null;
  }> {
    const [
      totalContacts,
      newContacts,
      readContacts,
      archivedContacts,
      sectorGroup,
    ] = await Promise.all([
      prisma.contactSubmission.count(),
      prisma.contactSubmission.count({ where: { status: "NEW" } }),
      prisma.contactSubmission.count({ where: { status: "READ" } }),
      prisma.contactSubmission.count({ where: { status: "ARCHIVED" } }),
      prisma.contactSubmission.groupBy({
        by: ["sector"],
        _count: { sector: true },
        orderBy: { _count: { sector: "desc" } },
        take: 1,
      }),
    ]);

    const mostSelectedSector =
      sectorGroup.length > 0 ? sectorGroup[0].sector : null;

    return {
      totalContacts,
      newContacts,
      readContacts,
      archivedContacts,
      mostSelectedSector,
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
