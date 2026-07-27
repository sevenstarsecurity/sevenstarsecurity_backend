import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createLeaderSchema = z.object({
  name: z
    .string()
    .min(3, "Leader name must be at least 3 characters")
    .max(100, "Leader name cannot exceed 100 characters")
    .trim(),
  role: z
    .string()
    .min(3, "Role must be at least 3 characters")
    .max(100, "Role cannot exceed 100 characters")
    .trim(),
  message: z
    .string()
    .max(3000, "Message cannot exceed 3000 characters")
    .optional()
    .or(z.literal("")),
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

export const updateLeaderSchema = createLeaderSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const leaderStatusSchema = z.object({
  isActive: z.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderLeadersSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid leader UUID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const leaderQuerySchema = z.object({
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
