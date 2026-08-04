"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pdfDocumentQuerySchema = exports.reorderPdfDocumentsSchema = exports.updatePdfStatusSchema = exports.updatePdfDocumentSchema = exports.createPdfDocumentSchema = void 0;
const zod_1 = require("zod");
// Accept public Google Drive share/view/open/uc links.
const GOOGLE_DRIVE_URL_REGEX = /^https?:\/\/(www\.)?(drive\.google\.com|docs\.google\.com)\//;
// ── Create / Update Schemas ────────────────────────────────────────────────────
exports.createPdfDocumentSchema = zod_1.z.object({
    title: zod_1.z
        .string()
        .min(1, "Title is required")
        .max(300, "Title cannot exceed 300 characters")
        .trim(),
    description: zod_1.z
        .string()
        .max(2000, "Description cannot exceed 2000 characters")
        .optional()
        .or(zod_1.z.literal("")),
    fileUrl: zod_1.z
        .string()
        .url("fileUrl must be a valid Google Drive URL")
        .regex(GOOGLE_DRIVE_URL_REGEX, "fileUrl must be a Google Drive link (drive.google.com or docs.google.com)"),
    displayOrder: zod_1.z.coerce
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
exports.updatePdfDocumentSchema = exports.createPdfDocumentSchema.partial();
exports.updatePdfStatusSchema = zod_1.z.object({
    isActive: zod_1.z.coerce.boolean("isActive must be a boolean"),
});
exports.reorderPdfDocumentsSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid PDF document ID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.pdfDocumentQuerySchema = zod_1.z.object({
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
//# sourceMappingURL=pdf.validation.js.map