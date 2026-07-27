import prisma from "@/lib/prisma";
import { LeadershipMember, LeadershipType, Prisma } from "@prisma/client";
import {
  CreateLeaderInput,
  UpdateLeaderInput,
  LeaderQueryInput,
  ReorderLeaderItemInput,
} from "@/types/leadership.types";

export class LeadershipRepository {
  // ── Public Fetch ──────────────────────────────────────────────────────────

  /**
   * Returns all active leaders of the given type, ordered by displayOrder ASC.
   * Used by the public-facing API — no authentication required.
   */
  public static async findActiveMembers(
    type: LeadershipType
  ): Promise<LeadershipMember[]> {
    return prisma.leadershipMember.findMany({
      where: { type, isActive: true },
      orderBy: { displayOrder: "asc" },
    });
  }

  // ── Admin Finders ─────────────────────────────────────────────────────────

  public static async findById(id: string): Promise<LeadershipMember | null> {
    return prisma.leadershipMember.findUnique({ where: { id } });
  }

  /**
   * Finds a member matching the given name within the same type.
   * Excludes the record identified by `excludeId` to support update duplicate checks.
   */
  public static async findByName(
    type: LeadershipType,
    name: string,
    excludeId?: string
  ): Promise<LeadershipMember | null> {
    return prisma.leadershipMember.findFirst({
      where: {
        type,
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  /**
   * Finds a member with the given displayOrder within the same type.
   * Excludes `excludeId` for update safety.
   */
  public static async findByDisplayOrder(
    type: LeadershipType,
    order: number,
    excludeId?: string
  ): Promise<LeadershipMember | null> {
    return prisma.leadershipMember.findFirst({
      where: {
        type,
        displayOrder: order,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  /**
   * Returns the highest displayOrder value for a given type, or 0 if none exist.
   */
  public static async findHighestDisplayOrder(
    type: LeadershipType
  ): Promise<number> {
    const highest = await prisma.leadershipMember.findFirst({
      where: { type },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    return highest?.displayOrder ?? 0;
  }

  /**
   * Counts the number of currently active members for a given type.
   * Used to enforce the maximum-active-leaders business rule.
   */
  public static async countActiveMembers(
    type: LeadershipType,
    excludeId?: string
  ): Promise<number> {
    return prisma.leadershipMember.count({
      where: {
        type,
        isActive: true,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    type: LeadershipType,
    query: LeaderQueryInput
  ): Promise<{ members: LeadershipMember[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.LeadershipMemberWhereInput = { type };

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

    const [members, total] = await Promise.all([
      prisma.leadershipMember.findMany({
        where,
        orderBy: { displayOrder: "asc" },
        skip,
        take: limit,
      }),
      prisma.leadershipMember.count({ where }),
    ]);

    return { members, total };
  }

  // ── Display Order Shift ───────────────────────────────────────────────────

  public static async shiftDisplayOrders(
    type: LeadershipType,
    fromOrder: number,
    options?: { toOrder?: number; increment?: number; excludeId?: string }
  ): Promise<void> {
    const { toOrder, increment = 1, excludeId } = options ?? {};
    const where: Prisma.LeadershipMemberWhereInput = {
      type,
      displayOrder: { gte: fromOrder, ...(toOrder !== undefined ? { lte: toOrder } : {}) },
    };
    if (excludeId) where.id = { not: excludeId };
    await prisma.leadershipMember.updateMany({ where, data: { displayOrder: { increment } } });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    data: CreateLeaderInput
  ): Promise<LeadershipMember> {
    return prisma.leadershipMember.create({
      data: {
        type: data.type,
        name: data.name,
        role: data.role,
        message: data.message || null,
        imageUrl: data.imageUrl,
        cloudinaryId: data.cloudinaryId,
        displayOrder: data.displayOrder ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  public static async update(
    id: string,
    data: UpdateLeaderInput
  ): Promise<LeadershipMember> {
    return prisma.leadershipMember.update({
      where: { id },
      data,
    });
  }

  public static async updateStatus(
    id: string,
    isActive: boolean
  ): Promise<LeadershipMember> {
    return prisma.leadershipMember.update({
      where: { id },
      data: { isActive },
    });
  }

  /**
   * Atomically updates displayOrder for multiple members using a Prisma transaction.
   * This guarantees that partial updates are rolled back if any individual update fails.
   */
  public static async reorder(
    items: ReorderLeaderItemInput[]
  ): Promise<void> {
    await prisma.$transaction(
      items.map((item) =>
        prisma.leadershipMember.update({
          where: { id: item.id },
          data: { displayOrder: item.displayOrder },
        })
      )
    );
  }

  public static async delete(id: string): Promise<LeadershipMember> {
    return prisma.leadershipMember.delete({ where: { id } });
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
