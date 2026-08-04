import { Request } from "express";
import { Staff } from "@prisma/client";
import { StaffRepository } from "@/repositories/staff.repository";
import { UploadService } from "@/services/upload.service";
import {
  CreateStaffInput,
  UpdateStaffInput,
  StaffQueryInput,
  ReorderStaffItemInput,
} from "@/types/staff.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class StaffService {
  // ── Public API Service ────────────────────────────────────────────────────

  /**
   * Returns all active staff members, ordered by displayOrder ASC.
   * No authentication required — intended for the public-facing website.
   */
  public static async getActiveStaff(): Promise<Staff[]> {
    return StaffRepository.findActiveStaff();
  }

  // ── Admin API Services ────────────────────────────────────────────────────

  public static async getAdminStaff(query: StaffQueryInput) {
    const { staff, total } = await StaffRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { staff, pagination: meta };
  }

  public static async getStaffById(id: string): Promise<Staff> {
    const staff = await StaffRepository.findById(id);
    if (!staff) throw new NotFoundError(`Staff member with ID '${id}' not found`);
    return staff;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createStaff(
    input: CreateStaffInput,
    adminId: string,
    req: Request
  ): Promise<Staff> {
    // 1. Check for duplicate name
    const existingName = await StaffRepository.findByName(input.name);
    if (existingName) {
      throw new ConflictError(`Staff member with name '${input.name}' already exists`);
    }

    // 2. Resolve displayOrder — auto-assign if not provided
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await StaffRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await StaffRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 3. Persist to database
    const newStaff = await StaffRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Write activity log
    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_CREATE",
      entity: "Staff",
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
    id: string,
    input: UpdateStaffInput,
    adminId: string,
    req: Request
  ): Promise<Staff> {
    const existingStaff = await this.getStaffById(id);

    // 1. Check for duplicate name (exclude self)
    if (input.name && input.name.toLowerCase() !== existingStaff.name.toLowerCase()) {
      const duplicateName = await StaffRepository.findByName(input.name, id);
      if (duplicateName) {
        throw new ConflictError(`Staff member with name '${input.name}' already exists`);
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
        await StaffRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await StaffRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. If Cloudinary image changed, delete the old asset
    if (
      input.cloudinaryId &&
      input.cloudinaryId !== existingStaff.cloudinaryId
    ) {
      try {
        await UploadService.deleteImage(existingStaff.cloudinaryId, adminId, req);
      } catch {
        // Non-fatal warning
      }
    }

    // 4. Persist changes
    const updatedStaff = await StaffRepository.update(id, input);

    // 5. Write activity log
    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_UPDATE",
      entity: "Staff",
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
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<Staff> {
    const existingStaff = await this.getStaffById(id);

    const updatedStaff = await StaffRepository.updateStatus(id, isActive);
    const action = isActive ? "STAFF_ENABLE" : "STAFF_DISABLE";

    await StaffRepository.writeActivityLog({
      adminId,
      action,
      entity: "Staff",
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
    items: ReorderStaffItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getStaffById(item.id);
    }

    await StaffRepository.reorder(items);

    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_REORDER",
      entity: "Staff",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteStaff(
    id: string,
    adminId: string,
    req: Request
  ): Promise<Staff> {
    const existingStaff = await this.getStaffById(id);

    if (existingStaff.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingStaff.cloudinaryId, adminId, req);
      } catch {
        // Logged inside UploadService
      }
    }

    const deletedStaff = await StaffRepository.delete(id);

    await StaffRepository.writeActivityLog({
      adminId,
      action: "STAFF_DELETE",
      entity: "Staff",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingStaff,
    });

    return deletedStaff;
  }
}
