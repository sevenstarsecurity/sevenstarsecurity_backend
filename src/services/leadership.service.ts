import { Request } from "express";
import { LeadershipMember, LeadershipType } from "@prisma/client";
import { LeadershipRepository } from "@/repositories/leadership.repository";
import { UploadService } from "@/services/upload.service";
import {
  CreateLeaderInput,
  UpdateLeaderInput,
  LeaderQueryInput,
  ReorderLeaderItemInput,
} from "@/types/leadership.types";
import { ConflictError, NotFoundError, AppError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

// ── Business Rule Constants ────────────────────────────────────────────────────

const MAX_ACTIVE_LEADERS = 3;

export class LeadershipService {
  // ── Public API Service ────────────────────────────────────────────────────

  /**
   * Returns all active members of the given type, ordered by displayOrder ASC.
   * No authentication required — intended for the public-facing website.
   */
  public static async getActiveMembers(
    type: LeadershipType
  ): Promise<LeadershipMember[]> {
    return LeadershipRepository.findActiveMembers(type);
  }

  // ── Admin API Services ────────────────────────────────────────────────────

  public static async getAdminMembers(
    type: LeadershipType,
    query: LeaderQueryInput
  ) {
    const { members, total } = await LeadershipRepository.findManyWithPagination(
      type,
      query
    );
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { members, pagination: meta };
  }

  public static async getMemberById(id: string): Promise<LeadershipMember> {
    const member = await LeadershipRepository.findById(id);
    if (!member) throw new NotFoundError(`Leadership member with ID '${id}' not found`);
    return member;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createLeader(
    input: CreateLeaderInput,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    const type = input.type;

    // 1. Enforce maximum 3 active leaders
    if (input.isActive !== false) {
      const activeCount = await LeadershipRepository.countActiveMembers(type);
      if (activeCount >= MAX_ACTIVE_LEADERS) {
        throw new AppError(
          `Cannot create leader: maximum of ${MAX_ACTIVE_LEADERS} active ${type.toLowerCase()}s is already reached`,
          409
        );
      }
    }

    // 2. Check for duplicate name within the same type
    const existingName = await LeadershipRepository.findByName(type, input.name);
    if (existingName) {
      throw new ConflictError(
        `A ${type.toLowerCase()} with name '${input.name}' already exists`
      );
    }

    // 3. Resolve displayOrder — auto-assign if not provided
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await LeadershipRepository.shiftDisplayOrders(type, finalOrder);
    } else {
      const highest = await LeadershipRepository.findHighestDisplayOrder(type);
      finalOrder = highest + 1;
    }

    // 4. Persist to database
    const newMember = await LeadershipRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 5. Write activity log
    const action = input.type === "EXECUTIVE" ? "EXECUTIVE_CREATE" : "LEADER_CREATE";
    await LeadershipRepository.writeActivityLog({
      adminId,
      action,
      entity: "LeadershipMember",
      entityId: newMember.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newMember,
    });

    return newMember;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateLeader(
    id: string,
    input: UpdateLeaderInput,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    const existingMember = await this.getMemberById(id);
    const type = existingMember.type;

    // 1. Check for duplicate name within the same type (exclude self)
    if (input.name && input.name.toLowerCase() !== existingMember.name.toLowerCase()) {
      const duplicateName = await LeadershipRepository.findByName(type, input.name, id);
      if (duplicateName) {
        throw new ConflictError(
          `A member with name '${input.name}' already exists in ${type.toLowerCase()}s`
        );
      }
    }

    // 2. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingMember.displayOrder
    ) {
      const oldOrder = existingMember.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await LeadershipRepository.shiftDisplayOrders(type, newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await LeadershipRepository.shiftDisplayOrders(type, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. If Cloudinary image changed, delete the old asset
    if (
      input.cloudinaryId &&
      input.cloudinaryId !== existingMember.cloudinaryId
    ) {
      try {
        await UploadService.deleteImage(existingMember.cloudinaryId, adminId, req);
      } catch {
        // Non-fatal warning
      }
    }

    // 4. Persist changes
    const updatedMember = await LeadershipRepository.update(id, input);

    // 5. Write activity log
    const action = type === "EXECUTIVE" ? "EXECUTIVE_UPDATE" : "LEADER_UPDATE";
    await LeadershipRepository.writeActivityLog({
      adminId,
      action,
      entity: "LeadershipMember",
      entityId: updatedMember.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingMember,
      newData: updatedMember,
    });

    return updatedMember;
  }

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateMemberStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    const existingMember = await this.getMemberById(id);
    const type = existingMember.type;

    // Guard: enabling LEADER cannot exceed the maximum active count
    if (isActive && !existingMember.isActive && type === "LEADER") {
      const activeCount = await LeadershipRepository.countActiveMembers(type, id);
      if (activeCount >= MAX_ACTIVE_LEADERS) {
        throw new AppError(
          `Cannot enable: maximum of ${MAX_ACTIVE_LEADERS} active leaders is already reached`,
          409
        );
      }
    }

    const updatedMember = await LeadershipRepository.updateStatus(id, isActive);
    const actionPrefix = type === "EXECUTIVE" ? "EXECUTIVE" : "LEADER";
    const action = isActive ? `${actionPrefix}_ENABLE` : `${actionPrefix}_DISABLE`;

    await LeadershipRepository.writeActivityLog({
      adminId,
      action,
      entity: "LeadershipMember",
      entityId: updatedMember.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingMember.isActive },
      newData: { isActive: updatedMember.isActive },
    });

    return updatedMember;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderLeaders(
    items: ReorderLeaderItemInput[],
    adminId: string,
    req: Request,
    type: LeadershipType = "LEADER"
  ): Promise<void> {
    for (const item of items) {
      await this.getMemberById(item.id);
    }

    await LeadershipRepository.reorder(items);

    const action = type === "EXECUTIVE" ? "EXECUTIVE_REORDER" : "LEADER_REORDER";
    await LeadershipRepository.writeActivityLog({
      adminId,
      action,
      entity: "LeadershipMember",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteLeader(
    id: string,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    const existingMember = await this.getMemberById(id);
    const type = existingMember.type;

    if (existingMember.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingMember.cloudinaryId, adminId, req);
      } catch {
        // Logged inside UploadService
      }
    }

    const deletedMember = await LeadershipRepository.delete(id);

    const action = type === "EXECUTIVE" ? "EXECUTIVE_DELETE" : "LEADER_DELETE";
    await LeadershipRepository.writeActivityLog({
      adminId,
      action,
      entity: "LeadershipMember",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingMember,
    });

    return deletedMember;
  }

  // ── EXECUTIVE WRAPPER METHODS ──────────────────────────────────────────────

  public static async getExecutives(query: LeaderQueryInput) {
    return this.getAdminMembers("EXECUTIVE", query);
  }

  public static async createExecutive(
    input: Omit<CreateLeaderInput, "type">,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    return this.createLeader({ ...input, type: "EXECUTIVE" }, adminId, req);
  }

  public static async updateExecutive(
    id: string,
    input: UpdateLeaderInput,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    return this.updateLeader(id, input, adminId, req);
  }

  public static async deleteExecutive(
    id: string,
    adminId: string,
    req: Request
  ): Promise<LeadershipMember> {
    return this.deleteLeader(id, adminId, req);
  }

  public static async reorderExecutives(
    items: ReorderLeaderItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    return this.reorderLeaders(items, adminId, req, "EXECUTIVE");
  }
}

