"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchService = void 0;
const branch_repository_1 = require("../repositories/branch.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class BranchService {
    // ── Public APIs ───────────────────────────────────────────────────────────
    static async getActiveBranches() {
        return branch_repository_1.BranchRepository.findActiveBranches();
    }
    static async getActiveBranchById(id) {
        const branch = await branch_repository_1.BranchRepository.findActiveBranchById(id);
        if (!branch) {
            throw new errors_1.NotFoundError(`Active branch with ID '${id}' not found`);
        }
        return branch;
    }
    // ── Admin APIs ────────────────────────────────────────────────────────────
    static async getAdminBranches(query) {
        const { branches, total } = await branch_repository_1.BranchRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { branches, pagination: meta };
    }
    static async getBranchById(id) {
        const branch = await branch_repository_1.BranchRepository.findById(id, true);
        if (!branch) {
            throw new errors_1.NotFoundError(`Branch with ID '${id}' not found`);
        }
        return branch;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createBranch(input, adminId, req) {
        // 1. Check duplicate name
        const existingName = await branch_repository_1.BranchRepository.findByName(input.name);
        if (existingName) {
            throw new errors_1.ConflictError(`Branch with name '${input.name}' already exists`);
        }
        // 2. Resolve display order
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await branch_repository_1.BranchRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await branch_repository_1.BranchRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 3. Create branch
        const newBranch = await branch_repository_1.BranchRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Activity log
        await branch_repository_1.BranchRepository.writeActivityLog({
            adminId,
            action: "BRANCH_CREATE",
            entity: "Branch",
            entityId: newBranch.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newBranch,
        });
        return newBranch;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateBranch(id, input, adminId, req) {
        const existingBranch = await this.getBranchById(id);
        // 1. Check duplicate name if changing
        if (input.name && input.name.toLowerCase() !== existingBranch.name.toLowerCase()) {
            const duplicateName = await branch_repository_1.BranchRepository.findByName(input.name, id);
            if (duplicateName) {
                throw new errors_1.ConflictError(`Branch with name '${input.name}' already exists`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingBranch.displayOrder) {
            const oldOrder = existingBranch.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await branch_repository_1.BranchRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await branch_repository_1.BranchRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. Update database
        const updatedBranch = await branch_repository_1.BranchRepository.update(id, input);
        // 4. Activity log
        await branch_repository_1.BranchRepository.writeActivityLog({
            adminId,
            action: "BRANCH_UPDATE",
            entity: "Branch",
            entityId: updatedBranch.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingBranch,
            newData: updatedBranch,
        });
        return updatedBranch;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateBranchStatus(id, isActive, adminId, req) {
        const existingBranch = await this.getBranchById(id);
        const updatedBranch = await branch_repository_1.BranchRepository.updateStatus(id, isActive);
        const action = isActive ? "BRANCH_ENABLE" : "BRANCH_DISABLE";
        await branch_repository_1.BranchRepository.writeActivityLog({
            adminId,
            action,
            entity: "Branch",
            entityId: updatedBranch.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingBranch.isActive },
            newData: { isActive: updatedBranch.isActive },
        });
        return updatedBranch;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderBranches(items, adminId, req) {
        for (const item of items) {
            await this.getBranchById(item.id);
        }
        await branch_repository_1.BranchRepository.reorder(items);
        await branch_repository_1.BranchRepository.writeActivityLog({
            adminId,
            action: "BRANCH_REORDER",
            entity: "Branch",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete (Cascade) ──────────────────────────────────────────────────────
    static async deleteBranch(id, adminId, req) {
        const existingBranch = await this.getBranchById(id);
        // Deletes branch and cascades staff deletion via DB foreign key relation
        const deletedBranch = await branch_repository_1.BranchRepository.delete(id);
        await branch_repository_1.BranchRepository.writeActivityLog({
            adminId,
            action: "BRANCH_DELETE",
            entity: "Branch",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingBranch,
        });
        return deletedBranch;
    }
}
exports.BranchService = BranchService;
//# sourceMappingURL=branch.service.js.map