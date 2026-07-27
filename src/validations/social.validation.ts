import { z } from "zod";
import { SocialPlatform } from "@prisma/client";

export const socialPlatformEnum = z.nativeEnum(SocialPlatform);

export const createSocialLinkSchema = z.object({
  platform: socialPlatformEnum,
  url: z.string().url("Must be a valid HTTPS URL"),
  displayOrder: z.number().int().nonnegative("displayOrder must be a positive integer or zero").optional(),
  isActive: z.boolean().optional(),
});

export const updateSocialLinkSchema = createSocialLinkSchema.partial();

export const socialStatusSchema = z.object({
  isActive: z.boolean(),
});

export const reorderSocialSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid social link UUID"),
      displayOrder: z.number().int().nonnegative("displayOrder must be a positive integer or zero"),
    })
  )
  .min(1, "Reorder array cannot be empty");

export const socialQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
  platform: z.nativeEnum(SocialPlatform).optional(),
  status: z.enum(["active", "inactive", "all"]).optional().default("all"),
});
