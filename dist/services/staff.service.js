"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffService = void 0;
const staff_repository_1 = require("../repositories/staff.repository");
const upload_service_1 = require("../services/upload.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class StaffService {
    // ── Public API Service ────────────────────────────────────────────────────
    /**
     * Returns all active staff members, ordered by displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static async getActiveStaff() {
        return staff_repository_1.StaffRepository.findActiveStaff();
    }
    // ── Admin API Services ────────────────────────────────────────────────────
    static async getAdminStaff(query) {
        const { staff, total } = await staff_repository_1.StaffRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { staff, pagination: meta };
    }
    static async getStaffById(id) {
        const staff = await staff_repository_1.StaffRepository.findById(id);
        if (!staff)
            throw new errors_1.NotFoundError(`Staff member with ID '${id}' not found`);
        return staff;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createStaff(input, adminId, req) {
        // 1. Check for duplicate name
        const existingName = await staff_repository_1.StaffRepository.findByName(input.name);
        if (existingName) {
            throw new errors_1.ConflictError(`Staff member with name '${input.name}' already exists`);
        }
        // 2. Resolve displayOrder — auto-assign if not provided
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await staff_repository_1.StaffRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await staff_repository_1.StaffRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 3. Persist to database
        const newStaff = await staff_repository_1.StaffRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Write activity log
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_CREATE",
            entity: "Staff",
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
    static async updateStaff(id, input, adminId, req) {
        const existingStaff = await this.getStaffById(id);
        // 1. Check for duplicate name (exclude self)
        if (input.name && input.name.toLowerCase() !== existingStaff.name.toLowerCase()) {
            const duplicateName = await staff_repository_1.StaffRepository.findByName(input.name, id);
            if (duplicateName) {
                throw new errors_1.ConflictError(`Staff member with name '${input.name}' already exists`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingStaff.displayOrder) {
            const oldOrder = existingStaff.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await staff_repository_1.StaffRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await staff_repository_1.StaffRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. If Cloudinary image changed, delete the old asset
        if (input.cloudinaryId &&
            input.cloudinaryId !== existingStaff.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingStaff.cloudinaryId, adminId, req);
            }
            catch {
                // Non-fatal warning
            }
        }
        // 4. Persist changes
        const updatedStaff = await staff_repository_1.StaffRepository.update(id, input);
        // 5. Write activity log
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_UPDATE",
            entity: "Staff",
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
    static async updateStaffStatus(id, isActive, adminId, req) {
        const existingStaff = await this.getStaffById(id);
        const updatedStaff = await staff_repository_1.StaffRepository.updateStatus(id, isActive);
        const action = isActive ? "STAFF_ENABLE" : "STAFF_DISABLE";
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action,
            entity: "Staff",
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
    static async reorderStaff(items, adminId, req) {
        for (const item of items) {
            await this.getStaffById(item.id);
        }
        await staff_repository_1.StaffRepository.reorder(items);
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_REORDER",
            entity: "Staff",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteStaff(id, adminId, req) {
        const existingStaff = await this.getStaffById(id);
        if (existingStaff.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingStaff.cloudinaryId, adminId, req);
            }
            catch {
                // Logged inside UploadService
            }
        }
        const deletedStaff = await staff_repository_1.StaffRepository.delete(id);
        await staff_repository_1.StaffRepository.writeActivityLog({
            adminId,
            action: "STAFF_DELETE",
            entity: "Staff",
            entityId: id,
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