"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.branchStaffQuerySchema = exports.reorderBranchStaffSchema = exports.branchStaffStatusSchema = exports.updateBranchStaffSchema = exports.createBranchStaffSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createBranchStaffSchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid("Invalid branch UUID"),
    name: zod_1.z
        .string()
        .min(3, "Staff name must be at least 3 characters")
        .max(100, "Staff name cannot exceed 100 characters")
        .trim(),
    designation: zod_1.z
        .string()
        .min(3, "Designation must be at least 3 characters")
        .max(100, "Designation cannot exceed 100 characters")
        .trim(),
    displayOrder: zod_1.z.coerce
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
// ── Update Schema ──────────────────────────────────────────────────────────────
exports.updateBranchStaffSchema = exports.createBranchStaffSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.branchStaffStatusSchema = zod_1.z.object({
    isActive: zod_1.z.coerce.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderBranchStaffSchema = zod_1.z.object({
    orderedIds: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid("Invalid branch staff UUID"),
        displayOrder: zod_1.z
            .number()
            .int()
            .positive("displayOrder must be a positive integer"),
    }))
        .min(1, "Reorder array cannot be empty"),
});
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.branchStaffQuerySchema = zod_1.z.object({
    branchId: zod_1.z.string().uuid("Invalid branch UUID").optional(),
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 10)),
    search: zod_1.z.string().optional(),
    status: zod_1.z.enum(["active", "inactive", "all"]).optional().default("all"),
});
//# sourceMappingURL=branch-staff.validation.js.map