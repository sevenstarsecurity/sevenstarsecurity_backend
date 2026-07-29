"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.socialQuerySchema = exports.reorderSocialSchema = exports.socialStatusSchema = exports.updateSocialLinkSchema = exports.createSocialLinkSchema = exports.socialPlatformEnum = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
exports.socialPlatformEnum = zod_1.z.nativeEnum(client_1.SocialPlatform);
exports.createSocialLinkSchema = zod_1.z.object({
    platform: exports.socialPlatformEnum,
    url: zod_1.z.string().url("Must be a valid HTTPS URL"),
    displayOrder: zod_1.z.number().int().nonnegative("displayOrder must be a positive integer or zero").optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.updateSocialLinkSchema = exports.createSocialLinkSchema.partial();
exports.socialStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
exports.reorderSocialSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid social link UUID"),
    displayOrder: zod_1.z.number().int().nonnegative("displayOrder must be a positive integer or zero"),
}))
    .min(1, "Reorder array cannot be empty");
exports.socialQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
    platform: zod_1.z.nativeEnum(client_1.SocialPlatform).optional(),
    status: zod_1.z.enum(["active", "inactive", "all"]).optional().default("all"),
});
//# sourceMappingURL=social.validation.js.map