import prisma from "@/lib/prisma";
import { Client, Prisma } from "@prisma/client";
import { CreateClientInput, UpdateClientInput, ClientQueryInput, ReorderItemInput } from "@/types/client.types";

export class ClientRepository {
  // ── Public Fetch ──────────────────────────────

  public static async findActiveClients(): Promise<Client[]> {
    return prisma.client.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────

  public static async findById(id: string): Promise<Client | null> {
    return prisma.client.findUnique({ where: { id } });
  }

  public static async findByName(name: string, excludeId?: string): Promise<Client | null> {
    return prisma.client.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findByDisplayOrder(order: number, excludeId?: string): Promise<Client | null> {
    return prisma.client.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.client.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ───────────

  public static async findManyWithPagination(query: ClientQueryInput): Promise<{
    clients: Client[];
    total: number;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.ClientWhereInput = {};

    if (query.search) {
      where.name = { contains: query.search, mode: "insensitive" };
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [clients, total] = await Promise.all([
      prisma.client.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.client.count({ where }),
    ]);

    return { clients, total };
  }

  // ── Display Order Shift ──────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.ClientWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.client.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────

  public static async create(data: CreateClientInput): Promise<Client> {
    return prisma.client.create({
      data: {
        name: data.name,
        logoUrl: data.logoUrl,
        cloudinaryId: data.cloudinaryId,
        websiteUrl: data.websiteUrl || null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(id: string, data: UpdateClientInput): Promise<Client> {
    return prisma.client.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(id: string, isActive: boolean): Promise<Client> {
    return prisma.client.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(items: ReorderItemInput[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.client.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<Client> {
    return prisma.client.delete({ where: { id } });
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
