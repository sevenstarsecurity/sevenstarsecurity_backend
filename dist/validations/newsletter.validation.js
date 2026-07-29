"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.newsletterQuerySchema = exports.verifyUnsubscribeSchema = exports.unsubscribeNewsletterSchema = exports.subscribeNewsletterSchema = void 0;
const zod_1 = require("zod");
exports.subscribeNewsletterSchema = zod_1.z.object({
    email: zod_1.z
        .string()
        .email("Invalid email address")
        .trim()
        .toLowerCase(),
});
exports.unsubscribeNewsletterSchema = zod_1.z.object({
    unsubscribeToken: zod_1.z.string().uuid("Invalid unsubscribe token"),
});
exports.verifyUnsubscribeSchema = zod_1.z.object({
    token: zod_1.z.string().uuid("Invalid token format"),
});
exports.newsletterQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 10)),
    search: zod_1.z.string().optional(),
    status: zod_1.z.enum(["subscribed", "unsubscribed", "all"]).optional().default("all"),
});
//# sourceMappingURL=newsletter.validation.js.map