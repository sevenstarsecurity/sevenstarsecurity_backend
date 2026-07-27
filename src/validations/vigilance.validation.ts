import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createVigilanceSchema = z.object({
  imageUrl: z.string().url("imageUrl must be a valid Cloudinary URL"),
  cloudinaryId: z.string().min(1, "cloudinaryId is required"),
  caption: z
    .string()
    .max(500, "Caption cannot exceed 500 characters")
    .optional()
    .or(z.literal("")),
  displayOrder: z.coerce
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.coerce.boolean().optional(),
});

// ── Update Schema ──────────────────────────────────────────────────────────────

export const updateVigilanceSchema = createVigilanceSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const vigilanceStatusSchema = z.object({
  isActive: z.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderVigilanceSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid image UUID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const vigilanceQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  status: z.enum(["active", "inactive", "all"]).optional().default("all"),
});
