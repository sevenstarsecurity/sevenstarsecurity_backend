"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffService = void 0;
const staff_repository_1 = require("../repositories/staff.repository");
const branch_service_1 = require("../services/branch.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
class StaffService {
    // ── Fetch Methods ─────────────────────────────────────────────────────────
    static async getStaffByBranchId(branchId) {
        // Ensure branch exists
        await branch_service_1.BranchService.getBranchById(branchId);
        return staff_repository_1.StaffRepository.findStaffByBranchId(branchId);
    }
    static async getStaffById(branchId, staffId) {
        // Ensure branch exists
        await branch_service_1.BranchService.getBranchById(branchId);
        const staff = await staff_repository_1.StaffRepository.findById(staffId, branchId);
        if (!staff) {
            throw new errors_1.NotFoundError(`Staff member with ID '${staffId}' not found in branch '${branchId}'`);
        }
        return staff;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createStaff(branchId, input, adminId, req) {
        // 1. Ensure branch exists
        await branch_service_1.BranchService.getBranchById(branchId);
        // 2. Check duplicate staff name in the same branch
        const existingName = await staff_repository_1.StaffRepository.findByNameInBranch(branchId, input.name);
        if (existingName) {
            throw new errors_1.ConflictError(`Staff member with name '${input.name}' already exists in this branch`);
        }
        // 3. Resolve display order within the branch
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await staff_repository_1.StaffRepository.shiftDisplayOrdersInBranch(branchId, finalOrder);
        }
        else {
            const highest = await staff_repository_1.StaffRepository.findHighestDisplayOrderInBranch(branchId);
            finalOrder = highest + 1;
        }
        // 4. Create record
        const newStaff = await staff_repository_1.StaffRepository.create(branchId, {
            ...input,
            displayOrder: finalOrder,
        });
        // 5. Write activity log
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_CREATE",
            entity: "BranchStaff",
            entityId: newStaff.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newStaff,
        });
        return newStaff;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateStaff(branchId, staffId, input, adminId, req) {
        const existingStaff = await this.getStaffById(branchId, staffId);
        // 1. Check duplicate name if changing
        if (input.name &&
            input.name.toLowerCase() !== existingStaff.name.toLowerCase()) {
            const duplicateName = await staff_repository_1.StaffRepository.findByNameInBranch(branchId, input.name, staffId);
            if (duplicateName) {
                throw new errors_1.ConflictError(`Staff member with name '${input.name}' already exists in this branch`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingStaff.displayOrder) {
            const oldOrder = existingStaff.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await staff_repository_1.StaffRepository.shiftDisplayOrdersInBranch(branchId, newOrder, { toOrder: oldOrder - 1, excludeId: staffId });
            }
            else {
                await staff_repository_1.StaffRepository.shiftDisplayOrdersInBranch(branchId, oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: staffId });
            }
        }
        // 3. Update record
        const updatedStaff = await staff_repository_1.StaffRepository.update(staffId, input);
        // 4. Activity log
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_UPDATE",
            entity: "BranchStaff",
            entityId: updatedStaff.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingStaff,
            newData: updatedStaff,
        });
        return updatedStaff;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateStaffStatus(branchId, staffId, isActive, adminId, req) {
        const existingStaff = await this.getStaffById(branchId, staffId);
        const updatedStaff = await staff_repository_1.StaffRepository.updateStatus(staffId, isActive);
        const action = isActive ? "STAFF_ENABLE" : "STAFF_DISABLE";
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action,
            entity: "BranchStaff",
            entityId: updatedStaff.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingStaff.isActive },
            newData: { isActive: updatedStaff.isActive },
        });
        return updatedStaff;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderStaff(branchId, items, adminId, req) {
        await branch_service_1.BranchService.getBranchById(branchId);
        for (const item of items) {
            await this.getStaffById(branchId, item.id);
        }
        await staff_repository_1.StaffRepository.reorder(items);
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_REORDER",
            entity: "BranchStaff",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: { branchId, items },
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteStaff(branchId, staffId, adminId, req) {
        const existingStaff = await this.getStaffById(branchId, staffId);
        const deletedStaff = await staff_repository_1.StaffRepository.delete(staffId);
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_DELETE",
            entity: "BranchStaff",
            entityId: staffId,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingStaff,
        });
        return deletedStaff;
    }
}
exports.StaffService = StaffService;
//# sourceMappingURL=staff.service.js.map