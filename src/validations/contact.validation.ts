import { z } from "zod";
import { ContactStatus } from "@prisma/client";

// Phone Regex: accepts Nepal & International formats (+977 98xxxxxxx, 98xxxxxxx, +1 xxx xxx xxxx)
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export const createContactSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name cannot exceed 100 characters")
    .trim(),
  email: z
    .string()
    .email("Invalid email address")
    .trim()
    .toLowerCase(),
  phone: z
    .string()
    .regex(PHONE_REGEX, "Phone number must be a valid Nepal or International format"),
  sector: z
    .string()
    .min(1, "Invalid contact sector")
    .max(50, "Sector cannot exceed 50 characters")
    .trim(),
  details: z
    .string()
    .min(10, "Details must be at least 10 characters")
    .max(3000, "Details cannot exceed 3000 characters")
    .trim(),
});

export const updateContactStatusSchema = z.object({
  status: z.nativeEnum(ContactStatus, {
    message: "Invalid contact status",
  }),
});

export const bulkUpdateContactStatusSchema = z.object({
  ids: z
    .array(z.string().uuid("Invalid contact submission UUID"))
    .min(1, "At least 1 contact ID is required"),
  status: z.nativeEnum(ContactStatus, {
    message: "Invalid contact status",
  }),
});

export const contactQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  sector: z.string().optional(),
  status: z.union([z.nativeEnum(ContactStatus), z.literal("all")]).optional().default("all"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});
