import prisma from "@/lib/prisma";
import { Staff, Prisma } from "@prisma/client";
import {
  CreateStaffInput,
  UpdateStaffInput,
  StaffQueryInput,
  ReorderStaffItemInput,
} from "@/types/staff.types";

export class StaffRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  /**
   * Returns all active staff members ordered by displayOrder ASC.
   * Used by the public-facing API — no authentication required.
   */
  public static async findActiveStaff(): Promise<Staff[]> {
    return prisma.staff.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<Staff | null> {
    return prisma.staff.findUnique({ where: { id } });
  }

  /**
   * Finds a staff member matching the given name.
   * Excludes the record identified by `excludeId` to support update duplicate checks.
   */
  public static async findByName(
    name: string,
    excludeId?: string
  ): Promise<Staff | null> {
    return prisma.staff.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  /**
   * Finds a staff member with the given displayOrder.
   * Excludes `excludeId` for update safety.
   */
  public static async findByDisplayOrder(
    order: number,
    excludeId?: string
  ): Promise<Staff | null> {
    return prisma.staff.findFirst({
      where: {
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  /**
   * Returns the highest displayOrder value, or 0 if none exist.
   */
  public static async findHighestDisplayOrder(): Promise<number> {
    const highest = await prisma.staff.findFirst({
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: StaffQueryInput
  ): Promise<{ staff: Staff[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.StaffWhereInput = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { role: { contains: query.search, mode: "insensitive" } },
      ];
    }

    if (query.status === "active") {
      where.isActive = true;
    } else if (query.status === "inactive") {
      where.isActive = false;
    }

    const [staff, total] = await Promise.all([
      prisma.staff.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.staff.count({ where }),
    ]);

    return { staff, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.StaffWhereInput = {
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.staff.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(data: CreateStaffInput): Promise<Staff> {
    return prisma.staff.create({
      data: {
        name: data.name,
        role: data.role,
        imageUrl: data.imageUrl,
        cloudinaryId: data.cloudinaryId,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateStaffInput
  ): Promise<Staff> {
    return prisma.staff.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<Staff> {
    return prisma.staff.update({
      where: { id },
      data: { isActive },
    });
  }

  /**
   * Atomically updates displayOrder for multiple staff members using a Prisma transaction.
   */
  public static async reorder(items: ReorderStaffItemInput[]): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.staff.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<Staff> {
    return prisma.staff.delete({ where: { id } });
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