import { z } from "zod";

// Accept public Google Drive share/view/open/uc links.
const GOOGLE_DRIVE_URL_REGEX = /^https?:\/\/(www\.)?(drive\.google\.com|docs\.google\.com)\//;

// ── Create / Update Schemas ────────────────────────────────────────────────────

export const createPdfDocumentSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(300, "Title cannot exceed 300 characters")
    .trim(),
  description: z
    .string()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional()
    .or(z.literal("")),
  fileUrl: z
    .string()
    .url("fileUrl must be a valid Google Drive URL")
    .regex(GOOGLE_DRIVE_URL_REGEX, "fileUrl must be a Google Drive link (drive.google.com or docs.google.com)"),
  displayOrder: z.coerce
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.coerce.boolean().optional(),
});

export const updatePdfDocumentSchema = createPdfDocumentSchema.partial();

export const updatePdfStatusSchema = z.object({
  isActive: z.coerce.boolean("isActive must be a boolean"),
});

export const reorderPdfDocumentsSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid PDF document ID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const pdfDocumentQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  status: z.enum(["active", "inactive", "all"]).optional().default("all"),
});