"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.staffQuerySchema = exports.reorderStaffSchema = exports.staffStatusSchema = exports.updateStaffSchema = exports.createStaffSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createStaffSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Staff name must be at least 3 characters")
        .max(100, "Staff name cannot exceed 100 characters")
        .trim(),
    role: zod_1.z
        .string()
        .min(3, "Role must be at least 3 characters")
        .max(100, "Role cannot exceed 100 characters")
        .trim(),
    imageUrl: zod_1.z.string().url("imageUrl must be a valid Cloudinary URL"),
    cloudinaryId: zod_1.z.string().min(1, "cloudinaryId is required"),
    displayOrder: zod_1.z.coerce
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
// ── Update Schema ──────────────────────────────────────────────────────────────
exports.updateStaffSchema = exports.createStaffSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.staffStatusSchema = zod_1.z.object({
    isActive: zod_1.z.coerce.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderStaffSchema = zod_1.z.object({
    orderedIds: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid("Invalid staff UUID"),
        displayOrder: zod_1.z
            .number()
            .int()
            .positive("displayOrder must be a positive integer"),
    }))
        .min(1, "Reorder array cannot be empty"),
});
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.staffQuerySchema = zod_1.z.object({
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
//# sourceMappingURL=staff.validation.js.map