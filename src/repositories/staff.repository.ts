import prisma from "@/lib/prisma";
import { BranchStaff, Prisma } from "@prisma/client";
import {
  CreateStaffInput,
  UpdateStaffInput,
  ReorderStaffItemInput,
} from "@/types/staff.types";

export class StaffRepository {
  // ── Finders ───────────────────────────────────────────────────────────────

  public static async findStaffByBranchId(
    branchId: string
  ): Promise<BranchStaff[]> {
    return prisma.branchStaff.findMany({
      where: { branchId },
      orderBy: { displayOrder: "asc" },
    });
  }

  public static async findById(
    id: string,
    branchId?: string
  ): Promise<BranchStaff | null> {
    return prisma.branchStaff.findFirst({
      where: {
        id,
        ...(branchId ? { branchId } : {}),
      },
    });
  }

  public static async findByNameInBranch(
    branchId: string,
    name: string,
    excludeId?: string
  ): Promise<BranchStaff | null> {
    return prisma.branchStaff.findFirst({
      where: {
        branchId,
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findByDisplayOrderInBranch(
    branchId: string,
    order: number,
    excludeId?: string
  ): Promise<BranchStaff | null> {
    return prisma.branchStaff.findFirst({
      where: {
        branchId,
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  public static async findHighestDisplayOrderInBranch(
    branchId: string
  ): Promise<number> {
    const highest = await prisma.branchStaff.findFirst({
      where: { branchId },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrdersInBranch(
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

  public static async create(
    branchId: string,
    data: CreateStaffInput
  ): Promise<BranchStaff> {
    return prisma.branchStaff.create({
      data: {
        branchId,
        name: data.name,
        designation: data.designation,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateStaffInput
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

  public static async reorder(items: ReorderStaffItemInput[]): Promise<void> {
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
