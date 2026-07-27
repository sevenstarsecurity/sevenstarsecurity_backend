import { Request } from "express";
import { BranchStaff } from "@prisma/client";
import { StaffRepository } from "@/repositories/staff.repository";
import { BranchService } from "@/services/branch.service";
import {
  CreateStaffInput,
  UpdateStaffInput,
  ReorderStaffItemInput,
} from "@/types/staff.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";

export class StaffService {
  // ── Fetch Methods ─────────────────────────────────────────────────────────

  public static async getStaffByBranchId(branchId: string): Promise<BranchStaff[]> {
    // Ensure branch exists
    await BranchService.getBranchById(branchId);
    return StaffRepository.findStaffByBranchId(branchId);
  }

  public static async getStaffById(
    branchId: string,
    staffId: string
  ): Promise<BranchStaff> {
    // Ensure branch exists
    await BranchService.getBranchById(branchId);

    const staff = await StaffRepository.findById(staffId, branchId);
    if (!staff) {
      throw new NotFoundError(
        `Staff member with ID '${staffId}' not found in branch '${branchId}'`
      );
    }
    return staff;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createStaff(
    branchId: string,
    input: CreateStaffInput,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    // 1. Ensure branch exists
    await BranchService.getBranchById(branchId);

    // 2. Check duplicate staff name in the same branch
    const existingName = await StaffRepository.findByNameInBranch(
      branchId,
      input.name
    );
    if (existingName) {
      throw new ConflictError(
        `Staff member with name '${input.name}' already exists in this branch`
      );
    }

    // 3. Resolve display order within the branch
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await StaffRepository.shiftDisplayOrdersInBranch(branchId, finalOrder);
    } else {
      const highest = await StaffRepository.findHighestDisplayOrderInBranch(
        branchId
      );
      finalOrder = highest + 1;
    }

    // 4. Create record
    const newStaff = await StaffRepository.create(branchId, {
      ...input,
      displayOrder: finalOrder,
    });

    // 5. Write activity log
    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_CREATE",
      entity: "BranchStaff",
      entityId: newStaff.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newStaff,
    });

    return newStaff;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateStaff(
    branchId: string,
    staffId: string,
    input: UpdateStaffInput,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existingStaff = await this.getStaffById(branchId, staffId);

    // 1. Check duplicate name if changing
    if (
      input.name &&
      input.name.toLowerCase() !== existingStaff.name.toLowerCase()
    ) {
      const duplicateName = await StaffRepository.findByNameInBranch(
        branchId,
        input.name,
        staffId
      );
      if (duplicateName) {
        throw new ConflictError(
          `Staff member with name '${input.name}' already exists in this branch`
        );
      }
    }

    // 2. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingStaff.displayOrder
    ) {
      const oldOrder = existingStaff.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await StaffRepository.shiftDisplayOrdersInBranch(branchId, newOrder, { toOrder: oldOrder - 1, excludeId: staffId });
      } else {
        await StaffRepository.shiftDisplayOrdersInBranch(branchId, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: staffId });
      }
    }

    // 3. Update record
    const updatedStaff = await StaffRepository.update(staffId, input);

    // 4. Activity log
    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_UPDATE",
      entity: "BranchStaff",
      entityId: updatedStaff.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingStaff,
      newData: updatedStaff,
    });

    return updatedStaff;
  }

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateStaffStatus(
    branchId: string,
    staffId: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existingStaff = await this.getStaffById(branchId, staffId);

    const updatedStaff = await StaffRepository.updateStatus(staffId, isActive);
    const action = isActive ? "STAFF_ENABLE" : "STAFF_DISABLE";

    await StaffRepository.writeActivityLog({
      adminId,
      action,
      entity: "BranchStaff",
      entityId: updatedStaff.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingStaff.isActive },
      newData: { isActive: updatedStaff.isActive },
    });

    return updatedStaff;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderStaff(
    branchId: string,
    items: ReorderStaffItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    await BranchService.getBranchById(branchId);

    for (const item of items) {
      await this.getStaffById(branchId, item.id);
    }

    await StaffRepository.reorder(items);

    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_REORDER",
      entity: "BranchStaff",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: { branchId, items },
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteStaff(
    branchId: string,
    staffId: string,
    adminId: string,
    req: Request
  ): Promise<BranchStaff> {
    const existingStaff = await this.getStaffById(branchId, staffId);

    const deletedStaff = await StaffRepository.delete(staffId);

    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_DELETE",
      entity: "BranchStaff",
      entityId: staffId,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingStaff,
    });

    return deletedStaff;
  }
}

