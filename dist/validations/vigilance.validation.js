"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.vigilanceQuerySchema = exports.reorderVigilanceSchema = exports.vigilanceStatusSchema = exports.updateVigilanceSchema = exports.createVigilanceSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createVigilanceSchema = zod_1.z.object({
    imageUrl: zod_1.z.string().url("imageUrl must be a valid Cloudinary URL"),
    cloudinaryId: zod_1.z.string().min(1, "cloudinaryId is required"),
    caption: zod_1.z
        .string()
        .max(500, "Caption cannot exceed 500 characters")
        .optional()
        .or(zod_1.z.literal("")),
    displayOrder: zod_1.z.coerce
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
// ── Update Schema ──────────────────────────────────────────────────────────────
exports.updateVigilanceSchema = exports.createVigilanceSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.vigilanceStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderVigilanceSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid image UUID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.vigilanceQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 10)),
    status: zod_1.z.enum(["active", "inactive", "all"]).optional().default("all"),
});
//# sourceMappingURL=vigilance.validation.js.map