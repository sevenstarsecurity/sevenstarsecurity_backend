"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactQuerySchema = exports.bulkUpdateContactStatusSchema = exports.updateContactStatusSchema = exports.createContactSchema = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
// Phone Regex: accepts Nepal & International formats (+977 98xxxxxxx, 98xxxxxxx, +1 xxx xxx xxxx)
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;
exports.createContactSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Name must be at least 3 characters")
        .max(100, "Name cannot exceed 100 characters")
        .trim(),
    email: zod_1.z
        .string()
        .email("Invalid email address")
        .trim()
        .toLowerCase(),
    phone: zod_1.z
        .string()
        .regex(PHONE_REGEX, "Phone number must be a valid Nepal or International format"),
    sector: zod_1.z
        .string()
        .min(1, "Invalid contact sector")
        .max(50, "Sector cannot exceed 50 characters")
        .trim(),
    details: zod_1.z
        .string()
        .min(10, "Details must be at least 10 characters")
        .max(3000, "Details cannot exceed 3000 characters")
        .trim(),
});
exports.updateContactStatusSchema = zod_1.z.object({
    status: zod_1.z.nativeEnum(client_1.ContactStatus, {
        message: "Invalid contact status",
    }),
});
exports.bulkUpdateContactStatusSchema = zod_1.z.object({
    ids: zod_1.z
        .array(zod_1.z.string().uuid("Invalid contact submission UUID"))
        .min(1, "At least 1 contact ID is required"),
    status: zod_1.z.nativeEnum(client_1.ContactStatus, {
        message: "Invalid contact status",
    }),
});
exports.contactQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 10)),
    search: zod_1.z.string().optional(),
    sector: zod_1.z.string().optional(),
    status: zod_1.z.union([zod_1.z.nativeEnum(client_1.ContactStatus), zod_1.z.literal("all")]).optional().default("all"),
    startDate: zod_1.z.string().optional(),
    endDate: zod_1.z.string().optional(),
});
//# sourceMappingURL=contact.validation.js.map