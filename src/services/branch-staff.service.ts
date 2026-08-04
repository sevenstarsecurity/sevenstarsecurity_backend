import { Request } from "express";
import { BranchStaff } from "@prisma/client";
import { BranchStaffRepository } from "@/repositories/branch-staff.repository";
import {
  CreateBranchStaffInput,
  UpdateBranchStaffInput,
  BranchStaffQueryInput,
  ReorderBranchStaffItemInput,
} from "@/types/branch-staff.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class BranchStaffService {
  // ── Public API Services ────────────────────────────────────────────────────

  /**
   * Returns all active branch staff members, ordered by branchId and displayOrder ASC.
   * No authentication required — intended for the public-facing website.
   */
  public static async getActiveBranchStaff(): Promise<BranchStaff[]> {
    return BranchStaffRepository.findActiveBranchStaff();
  }

  /**
   * Returns all active staff members belonging to a specific branch.
   */
  public static async getActiveStaffByBranch(branchId: string): Promise<BranchStaff[]> {
    return BranchStaffRepository.findActiveByBranchId(branchId);
  }

  // ── Admin API Services ────────────────────────────────────────────────────

  public static async getAdminBranchStaff(query: BranchStaffQueryInput) {
    const { branchStaff, total } = await BranchStaffRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { branchStaff, pagination: meta };
  }

  public static async getBranchStaffById(id: string): Promise<BranchStaff> {
    const branchStaff = await BranchStaffRepository.findById(id);
    if (!branchStaff) {
      throw new NotFoundError(`Branch staff member with ID '${id}' not found`);
    }
    return branchStaff;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createBranchStaff(
    input: CreateBranchStaffInput,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    // 1. Check for duplicate name within the same branch
    const existingName = await BranchStaffRepository.findByName(input.name, input.branchId);
    if (existingName) {
      throw new ConflictError(`Branch staff member with name '${input.name}' already exists in this branch`);
    }

    // 2. Resolve displayOrder — auto-assign per branch if not provided
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await BranchStaffRepository.shiftDisplayOrders(input.branchId, finalOrder);
    } else {
      const highest = await BranchStaffRepository.findHighestDisplayOrder(input.branchId);
      finalOrder = highest + 1;
    }

    // 3. Persist to database
    const newBranchStaff = await BranchStaffRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Write activity log
    await BranchStaffRepository.writeActivityLog({
      adminId,
      action: "BRANCH_STAFF_CREATE",
      entity: "BranchStaff",
      entityId: newBranchStaff.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newBranchStaff,
    });

    return newBranchStaff;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateBranchStaff(
    id: string,
    input: UpdateBranchStaffInput,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existing = await this.getBranchStaffById(id);

    // 1. Check duplicate name if changing within the same branch
    const finalBranchId = input.branchId ?? existing.branchId;
    if (
      input.name &&
      input.name.toLowerCase() !== existing.name.toLowerCase()
    ) {
      const duplicateName = await BranchStaffRepository.findByName(input.name, finalBranchId, id);
      if (duplicateName) {
        throw new ConflictError(`Branch staff member with name '${input.name}' already exists in this branch`);
      }
    }

    // 2. Shift display orders if changing (within the branch)
    const oldOrder = existing.displayOrder;
    const newOrder = input.displayOrder;
    const branchChanged = input.branchId && input.branchId !== existing.branchId;

    if (newOrder !== undefined && newOrder !== oldOrder) {
      if (branchChanged) {
        await BranchStaffRepository.shiftDisplayOrders(input.branchId!, newOrder);
      } else if (newOrder < oldOrder) {
        await BranchStaffRepository.shiftDisplayOrders(existing.branchId, newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await BranchStaffRepository.shiftDisplayOrders(existing.branchId, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. Persist changes
    const updated = await BranchStaffRepository.update(id, input);

    // 4. Write activity log
    await BranchStaffRepository.writeActivityLog({
      adminId,
      action: "BRANCH_STAFF_UPDATE",
      entity: "BranchStaff",
      entityId: updated.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existing,
      newData: updated,
    });

    return updated;
  }

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateBranchStaffStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existing = await this.getBranchStaffById(id);

    const updated = await BranchStaffRepository.updateStatus(id, isActive);
    const action = isActive ? "BRANCH_STAFF_ENABLE" : "BRANCH_STAFF_DISABLE";

    await BranchStaffRepository.writeActivityLog({
      adminId,
      action,
      entity: "BranchStaff",
      entityId: updated.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existing.isActive },
      newData: { isActive: updated.isActive },
    });

    return updated;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderBranchStaff(
    items: ReorderBranchStaffItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getBranchStaffById(item.id);
    }

    await BranchStaffRepository.reorder(items);

    await BranchStaffRepository.writeActivityLog({
      adminId,
      action: "BRANCH_STAFF_REORDER",
      entity: "BranchStaff",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteBranchStaff(
    id: string,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existing = await this.getBranchStaffById(id);

    const deleted = await BranchStaffRepository.delete(id);

    await BranchStaffRepository.writeActivityLog({
      adminId,
      action: "BRANCH_STAFF_DELETE",
      entity: "BranchStaff",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existing,
    });

    return deleted;
  }
}