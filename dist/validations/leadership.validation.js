"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.leaderQuerySchema = exports.reorderLeadersSchema = exports.leaderStatusSchema = exports.updateLeaderSchema = exports.createLeaderSchema = void 0;
const zod_1 = require("zod");
// ── Create Schema ──────────────────────────────────────────────────────────────
exports.createLeaderSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Leader name must be at least 3 characters")
        .max(100, "Leader name cannot exceed 100 characters")
        .trim(),
    role: zod_1.z
        .string()
        .min(3, "Role must be at least 3 characters")
        .max(100, "Role cannot exceed 100 characters")
        .trim(),
    message: zod_1.z
        .string()
        .max(3000, "Message cannot exceed 3000 characters")
        .optional()
        .or(zod_1.z.literal("")),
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
exports.updateLeaderSchema = exports.createLeaderSchema.partial();
// ── Status Toggle Schema ───────────────────────────────────────────────────────
exports.leaderStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
// ── Reorder Schema ─────────────────────────────────────────────────────────────
exports.reorderLeadersSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid leader UUID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.leaderQuerySchema = zod_1.z.object({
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
//# sourceMappingURL=leadership.validation.js.map