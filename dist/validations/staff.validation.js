"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reorderStaffSchema = exports.staffStatusSchema = exports.updateStaffSchema = exports.createStaffSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createStaffSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Staff name must be at least 3 characters")
        .max(100, "Staff name cannot exceed 100 characters")
        .trim(),
    designation: zod_1.z
        .string()
        .min(3, "Designation must be at least 3 characters")
        .max(120, "Designation cannot exceed 120 characters")
        .trim(),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.boolean().optional(),
});
// ── Update Schema ──────────────────────────────────────────────────────────────
exports.updateStaffSchema = exports.createStaffSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.staffStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderStaffSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid staff UUID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
//# sourceMappingURL=staff.validation.js.map