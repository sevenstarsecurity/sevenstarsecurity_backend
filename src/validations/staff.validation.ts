import { z } from "zod";

// ── Create Schema ──────────────────────────────────────────────────────────────

export const createStaffSchema = z.object({
  name: z
    .string()
    .min(3, "Staff name must be at least 3 characters")
    .max(100, "Staff name cannot exceed 100 characters")
    .trim(),
  designation: z
    .string()
    .min(3, "Designation must be at least 3 characters")
    .max(120, "Designation cannot exceed 120 characters")
    .trim(),
  displayOrder: z
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
  isActive: z.boolean().optional(),
});

// ── Update Schema ──────────────────────────────────────────────────────────────

export const updateStaffSchema = createStaffSchema.partial();

// ── Status Toggle Schema ───────────────────────────────────────────────────────

export const staffStatusSchema = z.object({
  isActive: z.boolean(),
});

// ── Reorder Schema ─────────────────────────────────────────────────────────────

export const reorderStaffSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid staff UUID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");
