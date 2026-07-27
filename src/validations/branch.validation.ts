import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createBranchSchema = z.object({
  name: z
    .string()
    .min(3, "Branch name must be at least 3 characters")
    .max(120, "Branch name cannot exceed 120 characters")
    .trim(),
  address: z
    .string()
    .min(3, "Address must be at least 3 characters")
    .trim(),
  phone: z.string().optional().or(z.literal("")),
  mobile: z.string().optional().or(z.literal("")),
  email: z
    .string()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  latitude: z
    .number()
    .min(-90, "Latitude must be between -90 and 90")
    .max(90, "Latitude must be between -90 and 90")
    .optional(),
  longitude: z
    .number()
    .min(-180, "Longitude must be between -180 and 180")
    .max(180, "Longitude must be between -180 and 180")
    .optional(),
  googleMapsUrl: z
    .string()
    .url("googleMapsUrl must be a valid URL")
    .optional()
    .or(z.literal("")),
  displayOrder: z
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.boolean().optional(),
});

// ── Update Schema ──────────────────────────────────────────────────────────────

export const updateBranchSchema = createBranchSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const branchStatusSchema = z.object({
  isActive: z.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderBranchesSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid branch UUID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const branchQuerySchema = z.object({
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
