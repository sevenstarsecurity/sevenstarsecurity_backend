"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.branchQuerySchema = exports.reorderBranchesSchema = exports.branchStatusSchema = exports.updateBranchSchema = exports.createBranchSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createBranchSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Branch name must be at least 3 characters")
        .max(120, "Branch name cannot exceed 120 characters")
        .trim(),
    address: zod_1.z
        .string()
        .min(3, "Address must be at least 3 characters")
        .trim(),
    phone: zod_1.z.string().optional().or(zod_1.z.literal("")),
    mobile: zod_1.z.string().optional().or(zod_1.z.literal("")),
    email: zod_1.z
        .string()
        .email("Invalid email address")
        .optional()
        .or(zod_1.z.literal("")),
    latitude: zod_1.z
        .number()
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .optional(),
    longitude: zod_1.z
        .number()
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .optional(),
    googleMapsUrl: zod_1.z
        .string()
        .url("googleMapsUrl must be a valid URL")
        .optional()
        .or(zod_1.z.literal("")),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.boolean().optional(),
});
// ── Update Schema ──────────────────────────────────────────────────────────────
exports.updateBranchSchema = exports.createBranchSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.branchStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderBranchesSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid branch UUID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.branchQuerySchema = zod_1.z.object({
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
//# sourceMappingURL=branch.validation.js.map