import { Request } from "express";
import { Branch } from "@prisma/client";
import { BranchRepository } from "@/repositories/branch.repository";
import {
  CreateBranchInput,
  UpdateBranchInput,
  BranchQueryInput,
  ReorderBranchItemInput,
} from "@/types/branch.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class BranchService {
  // ── Public APIs ───────────────────────────────────────────────────────────

  public static async getActiveBranches(): Promise<Branch[]> {
    return BranchRepository.findActiveBranches();
  }

  public static async getActiveBranchById(id: string): Promise<Branch> {
    const branch = await BranchRepository.findActiveBranchById(id);
    if (!branch) {
      throw new NotFoundError(`Active branch with ID '${id}' not found`);
    }
    return branch;
  }

  // ── Admin APIs ────────────────────────────────────────────────────────────

  public static async getAdminBranches(query: BranchQueryInput) {
    const { branches, total } = await BranchRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { branches, pagination: meta };
  }

  public static async getBranchById(id: string): Promise<Branch> {
    const branch = await BranchRepository.findById(id, true);
    if (!branch) {
      throw new NotFoundError(`Branch with ID '${id}' not found`);
    }
    return branch;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createBranch(
    input: CreateBranchInput,
    adminId: string,
    req: Request
  ): Promise<Branch> {
    // 1. Check duplicate name
    const existingName = await BranchRepository.findByName(input.name);
    if (existingName) {
      throw new ConflictError(`Branch with name '${input.name}' already exists`);
    }

    // 2. Resolve display order
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await BranchRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await BranchRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 3. Create branch
    const newBranch = await BranchRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Activity log
    await BranchRepository.writeActivityLog({
      adminId,
      action: "BRANCH_CREATE",
      entity: "Branch",
      entityId: newBranch.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newBranch,
    });

    return newBranch;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateBranch(
    id: string,
    input: UpdateBranchInput,
    adminId: string,
    req: Request
  ): Promise<Branch> {
    const existingBranch = await this.getBranchById(id);

    // 1. Check duplicate name if changing
    if (input.name && input.name.toLowerCase() !== existingBranch.name.toLowerCase()) {
      const duplicateName = await BranchRepository.findByName(input.name, id);
      if (duplicateName) {
        throw new ConflictError(`Branch with name '${input.name}' already exists`);
      }
    }

    // 2. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingBranch.displayOrder
    ) {
      const oldOrder = existingBranch.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await BranchRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await BranchRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. Update database
    const updatedBranch = await BranchRepository.update(id, input);

    // 4. Activity log
    await BranchRepository.writeActivityLog({
      adminId,
      action: "BRANCH_UPDATE",
      entity: "Branch",
      entityId: updatedBranch.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingBranch,
      newData: updatedBranch,
    });

    return updatedBranch;
  }

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateBranchStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<Branch> {
    const existingBranch = await this.getBranchById(id);

    const updatedBranch = await BranchRepository.updateStatus(id, isActive);
    const action = isActive ? "BRANCH_ENABLE" : "BRANCH_DISABLE";

    await BranchRepository.writeActivityLog({
      adminId,
      action,
      entity: "Branch",
      entityId: updatedBranch.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingBranch.isActive },
      newData: { isActive: updatedBranch.isActive },
    });

    return updatedBranch;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderBranches(
    items: ReorderBranchItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getBranchById(item.id);
    }

    await BranchRepository.reorder(items);

    await BranchRepository.writeActivityLog({
      adminId,
      action: "BRANCH_REORDER",
      entity: "Branch",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete (Cascade) ──────────────────────────────────────────────────────

  public static async deleteBranch(
    id: string,
    adminId: string,
    req: Request
  ): Promise<Branch> {
    const existingBranch = await this.getBranchById(id);

    // Deletes branch and cascades staff deletion via DB foreign key relation
    const deletedBranch = await BranchRepository.delete(id);

    await BranchRepository.writeActivityLog({
      adminId,
      action: "BRANCH_DELETE",
      entity: "Branch",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingBranch,
    });

    return deletedBranch;
  }
}

