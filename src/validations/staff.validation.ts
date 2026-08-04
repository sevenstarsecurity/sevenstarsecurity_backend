import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createStaffSchema = z.object({
  name: z
    .string()
    .min(3, "Staff name must be at least 3 characters")
    .max(100, "Staff name cannot exceed 100 characters")
    .trim(),
  role: z
    .string()
    .min(3, "Role must be at least 3 characters")
    .max(100, "Role cannot exceed 100 characters")
    .trim(),
  imageUrl: z.string().url("imageUrl must be a valid Cloudinary URL"),
  cloudinaryId: z.string().min(1, "cloudinaryId is required"),
  displayOrder: z.coerce
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.coerce.boolean().optional(),
});

// ── Update Schema ──────────────────────────────────────────────────────────────

export const updateStaffSchema = createStaffSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const staffStatusSchema = z.object({
  isActive: z.coerce.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderStaffSchema = z.object({
  orderedIds: z
    .array(
      z.object({
        id: z.string().uuid("Invalid staff UUID"),
        displayOrder: z
          .number()
          .int()
          .positive("displayOrder must be a positive integer"),
      })
    )
    .min(1, "Reorder array cannot be empty"),
});

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const staffQuerySchema = z.object({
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