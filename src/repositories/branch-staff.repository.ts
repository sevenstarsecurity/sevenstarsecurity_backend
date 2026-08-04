import prisma from "@/lib/prisma";
import { BranchStaff, Prisma } from "@prisma/client";
import {
  CreateBranchStaffInput,
  UpdateBranchStaffInput,
  BranchStaffQueryInput,
  ReorderBranchStaffItemInput,
} from "@/types/branch-staff.types";

export class BranchStaffRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  /**
   * Returns all active branch staff ordered by branchId, then displayOrder ASC.
   * Used by the public-facing API — no authentication required.
   */
  public static async findActiveBranchStaff(): Promise<BranchStaff[]> {
    return prisma.branchStaff.findMany({
      where: { isActive: true },
      orderBy: [{ branchId: "asc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
    });
  }

  /**
   * Returns all active staff for a specific branch.
   */
  public static async findActiveByBranchId(branchId: string): Promise<BranchStaff[]> {
    return prisma.branchStaff.findMany({
      where: { branchId, isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<BranchStaff | null> {
    return prisma.branchStaff.findUnique({ where: { id } });
  }

  public static async findByName(
    name: string,
    branchId: string,
    excludeId?: string
  ): Promise<BranchStaff | null> {
    return prisma.branchStaff.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        branchId,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrder(branchId: string): Promise<number> {
    const highest = await prisma.branchStaff.findFirst({
      where: { branchId },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: BranchStaffQueryInput
  ): Promise<{ branchStaff: BranchStaff[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.BranchStaffWhereInput = {};

    if (query.branchId) {
      where.branchId = query.branchId;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { designation: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [branchStaff, total] = await Promise.all([
      prisma.branchStaff.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        skip,
        take: limit,
        include: { branch: { select: { id: true, name: true } } },
      }),
      prisma.branchStaff.count({ where }),
    ]);

    return { branchStaff, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    branchId: string,
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.BranchStaffWhereInput = {
      branchId,
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.branchStaff.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(data: CreateBranchStaffInput): Promise<BranchStaff> {
    return prisma.branchStaff.create({
      data: {
        branchId: data.branchId,
        name: data.name,
        designation: data.designation,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateBranchStaffInput
  ): Promise<BranchStaff> {
    return prisma.branchStaff.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<BranchStaff> {
    return prisma.branchStaff.update({
      where: { id },
      data: { isActive },
    });
  }

  public static async reorder(items: ReorderBranchStaffItemInput[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.branchStaff.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<BranchStaff> {
    return prisma.branchStaff.delete({ where: { id } });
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