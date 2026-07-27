import { z } from "zod";

export const createClientSchema = z.object({
  name: z
    .string()
    .min(3, "Client name must be at least 3 characters")
    .max(120, "Client name cannot exceed 120 characters")
    .trim(),
  logoUrl: z.string().url("logoUrl must be a valid URL"),
  cloudinaryId: z.string().min(1, "cloudinaryId is required"),
  websiteUrl: z.string().url("websiteUrl must be a valid URL").optional().or(z.literal("")),
  displayOrder: z.coerce.number().int().nonnegative("displayOrder must be a positive integer or zero").optional(),
  isActive: z.coerce.boolean().optional(),
});

export const updateClientSchema = createClientSchema.partial();

export const clientStatusSchema = z.object({
  isActive: z.boolean(),
});

export const reorderClientsSchema = z.array(
  z.object({
    id: z.string().uuid("Invalid client UUID"),
    displayOrder: z.number().int().nonnegative("displayOrder must be a positive integer or zero"),
  })
).min(1, "Reorder array cannot be empty");

export const clientQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  status: z.enum(["active", "inactive", "all"]).optional().default("all"),
});
