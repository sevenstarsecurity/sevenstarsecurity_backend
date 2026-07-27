import { z } from "zod";

export const subscribeNewsletterSchema = z.object({
  email: z
    .string()
    .email("Invalid email address")
    .trim()
    .toLowerCase(),
});

export const unsubscribeNewsletterSchema = z.object({
  unsubscribeToken: z.string().uuid("Invalid unsubscribe token"),
});

export const verifyUnsubscribeSchema = z.object({
  token: z.string().uuid("Invalid token format"),
});

export const newsletterQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
  status: z.enum(["subscribed", "unsubscribed", "all"]).optional().default("all"),
});
