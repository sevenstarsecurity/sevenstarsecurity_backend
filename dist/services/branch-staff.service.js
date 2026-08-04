"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchStaffService = void 0;
const branch_staff_repository_1 = require("../repositories/branch-staff.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class BranchStaffService {
    // ── Public API Services ────────────────────────────────────────────────────
    /**
     * Returns all active branch staff members, ordered by branchId and displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static async getActiveBranchStaff() {
        return branch_staff_repository_1.BranchStaffRepository.findActiveBranchStaff();
    }
    /**
     * Returns all active staff members belonging to a specific branch.
     */
    static async getActiveStaffByBranch(branchId) {
        return branch_staff_repository_1.BranchStaffRepository.findActiveByBranchId(branchId);
    }
    // ── Admin API Services ────────────────────────────────────────────────────
    static async getAdminBranchStaff(query) {
        const { branchStaff, total } = await branch_staff_repository_1.BranchStaffRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { branchStaff, pagination: meta };
    }
    static async getBranchStaffById(id) {
        const branchStaff = await branch_staff_repository_1.BranchStaffRepository.findById(id);
        if (!branchStaff) {
            throw new errors_1.NotFoundError(`Branch staff member with ID '${id}' not found`);
        }
        return branchStaff;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createBranchStaff(input, adminId, req) {
        // 1. Check for duplicate name within the same branch
        const existingName = await branch_staff_repository_1.BranchStaffRepository.findByName(input.name, input.branchId);
        if (existingName) {
            throw new errors_1.ConflictError(`Branch staff member with name '${input.name}' already exists in this branch`);
        }
        // 2. Resolve displayOrder — auto-assign per branch if not provided
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await branch_staff_repository_1.BranchStaffRepository.shiftDisplayOrders(input.branchId, finalOrder);
        }
        else {
            const highest = await branch_staff_repository_1.BranchStaffRepository.findHighestDisplayOrder(input.branchId);
            finalOrder = highest + 1;
        }
        // 3. Persist to database
        const newBranchStaff = await branch_staff_repository_1.BranchStaffRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Write activity log
        await branch_staff_repository_1.BranchStaffRepository.writeActivityLog({
            adminId,
            action: "BRANCH_STAFF_CREATE",
            entity: "BranchStaff",
            entityId: newBranchStaff.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newBranchStaff,
        });
        return newBranchStaff;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateBranchStaff(id, input, adminId, req) {
        const existing = await this.getBranchStaffById(id);
        // 1. Check duplicate name if changing within the same branch
        const finalBranchId = input.branchId ?? existing.branchId;
        if (input.name &&
            input.name.toLowerCase() !== existing.name.toLowerCase()) {
            const duplicateName = await branch_staff_repository_1.BranchStaffRepository.findByName(input.name, finalBranchId, id);
            if (duplicateName) {
                throw new errors_1.ConflictError(`Branch staff member with name '${input.name}' already exists in this branch`);
            }
        }
        // 2. Shift display orders if changing (within the branch)
        const oldOrder = existing.displayOrder;
        const newOrder = input.displayOrder;
        const branchChanged = input.branchId && input.branchId !== existing.branchId;
        if (newOrder !== undefined && newOrder !== oldOrder) {
            if (branchChanged) {
                await branch_staff_repository_1.BranchStaffRepository.shiftDisplayOrders(input.branchId, newOrder);
            }
            else if (newOrder < oldOrder) {
                await branch_staff_repository_1.BranchStaffRepository.shiftDisplayOrders(existing.branchId, newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await branch_staff_repository_1.BranchStaffRepository.shiftDisplayOrders(existing.branchId, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. Persist changes
        const updated = await branch_staff_repository_1.BranchStaffRepository.update(id, input);
        // 4. Write activity log
        await branch_staff_repository_1.BranchStaffRepository.writeActivityLog({
            adminId,
            action: "BRANCH_STAFF_UPDATE",
            entity: "BranchStaff",
            entityId: updated.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existing,
            newData: updated,
        });
        return updated;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateBranchStaffStatus(id, isActive, adminId, req) {
        const existing = await this.getBranchStaffById(id);
        const updated = await branch_staff_repository_1.BranchStaffRepository.updateStatus(id, isActive);
        const action = isActive ? "BRANCH_STAFF_ENABLE" : "BRANCH_STAFF_DISABLE";
        await branch_staff_repository_1.BranchStaffRepository.writeActivityLog({
            adminId,
            action,
            entity: "BranchStaff",
            entityId: updated.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existing.isActive },
            newData: { isActive: updated.isActive },
        });
        return updated;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderBranchStaff(items, adminId, req) {
        for (const item of items) {
            await this.getBranchStaffById(item.id);
        }
        await branch_staff_repository_1.BranchStaffRepository.reorder(items);
        await branch_staff_repository_1.BranchStaffRepository.writeActivityLog({
            adminId,
            action: "BRANCH_STAFF_REORDER",
            entity: "BranchStaff",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteBranchStaff(id, adminId, req) {
        const existing = await this.getBranchStaffById(id);
        const deleted = await branch_staff_repository_1.BranchStaffRepository.delete(id);
        await branch_staff_repository_1.BranchStaffRepository.writeActivityLog({
            adminId,
            action: "BRANCH_STAFF_DELETE",
            entity: "BranchStaff",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existing,
        });
        return deleted;
    }
}
exports.BranchStaffService = BranchStaffService;
//# sourceMappingURL=branch-staff.service.js.map