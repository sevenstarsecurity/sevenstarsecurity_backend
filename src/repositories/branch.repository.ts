import prisma from "@/lib/prisma";
import { Branch, Prisma } from "@prisma/client";
import {
  CreateBranchInput,
  UpdateBranchInput,
  BranchQueryInput,
  ReorderBranchItemInput,
} from "@/types/branch.types";

export class BranchRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  /**
   * Returns all active branches ordered by displayOrder ASC,
   * including active staff members ordered by displayOrder ASC.
   */
  public static async findActiveBranches(): Promise<Branch[]> {
    return prisma.branch.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      include: {
        staffMembers: {
          where: { isActive: true },
          orderBy: { displayOrder: "asc" },
        },
      },
    });
  }

  /**
   * Returns an active branch by ID including active staff members.
   */
  public static async findActiveBranchById(id: string): Promise<Branch | null> {
    return prisma.branch.findFirst({
      where: { id, isActive: true },
      include: {
        staffMembers: {
          where: { isActive: true },
          orderBy: { displayOrder: "asc" },
        },
      },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(
    id: string,
    includeStaff = true
  ): Promise<Branch | null> {
    return prisma.branch.findUnique({
      where: { id },
      ...(includeStaff
        ? {
            include: {
              staffMembers: {
                orderBy: { displayOrder: "asc" },
              },
            },
          }
        : {}),
    });
  }

  public static async findByName(
    name: string,
    excludeId?: string
  ): Promise<Branch | null> {
    return prisma.branch.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findByDisplayOrder(
    order: number,
    excludeId?: string
  ): Promise<Branch | null> {
    return prisma.branch.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.branch.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: BranchQueryInput
  ): Promise<{ branches: Branch[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.BranchWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { address: { contains: query.search, mode: "insensitive" } },
        { email: { contains: query.search, mode: "insensitive" } },
        { phone: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [branches, total] = await Promise.all([
      prisma.branch.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
        include: {
          staffMembers: {
            orderBy: { displayOrder: "asc" },
          },
        },
      }),
      prisma.branch.count({ where }),
    ]);

    return { branches, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.BranchWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.branch.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(data: CreateBranchInput): Promise<Branch> {
    return prisma.branch.create({
      data: {
        name: data.name,
        address: data.address,
        phone: data.phone || "",
        mobile: data.mobile || null,
        email: data.email || null,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        googleMapsUrl: data.googleMapsUrl || null,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateBranchInput
  ): Promise<Branch> {
    return prisma.branch.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<Branch> {
    return prisma.branch.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(items: ReorderBranchItemInput[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.branch.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<Branch> {
    return prisma.branch.delete({
      where: { id },
      include: { staffMembers: true },
    });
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
