import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createBranchStaffSchema = z.object({
  branchId: z.string().uuid("Invalid branch UUID"),
  name: z
    .string()
    .min(3, "Staff name must be at least 3 characters")
    .max(100, "Staff name cannot exceed 100 characters")
    .trim(),
  designation: z
    .string()
    .min(3, "Designation must be at least 3 characters")
    .max(100, "Designation cannot exceed 100 characters")
    .trim(),
  displayOrder: z.coerce
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.coerce.boolean().optional(),
});

// ── Update Schema ──────────────────────────────────────────────────────────────

export const updateBranchStaffSchema = createBranchStaffSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const branchStaffStatusSchema = z.object({
  isActive: z.coerce.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderBranchStaffSchema = z.object({
  orderedIds: z
    .array(
      z.object({
        id: z.string().uuid("Invalid branch staff UUID"),
        displayOrder: z
          .number()
          .int()
          .positive("displayOrder must be a positive integer"),
      })
    )
    .min(1, "Reorder array cannot be empty"),
});

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const branchStaffQuerySchema = z.object({
  branchId: z.string().uuid("Invalid branch UUID").optional(),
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