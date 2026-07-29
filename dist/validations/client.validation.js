"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientQuerySchema = exports.reorderClientsSchema = exports.clientStatusSchema = exports.updateClientSchema = exports.createClientSchema = void 0;
const zod_1 = require("zod");
exports.createClientSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .min(3, "Client name must be at least 3 characters")
        .max(120, "Client name cannot exceed 120 characters")
        .trim(),
    logoUrl: zod_1.z.string().url("logoUrl must be a valid URL"),
    cloudinaryId: zod_1.z.string().min(1, "cloudinaryId is required"),
    websiteUrl: zod_1.z.string().url("websiteUrl must be a valid URL").optional().or(zod_1.z.literal("")),
    displayOrder: zod_1.z.coerce.number().int().nonnegative("displayOrder must be a positive integer or zero").optional(),
    isActive: zod_1.z.coerce.boolean().optional(),
});
exports.updateClientSchema = exports.createClientSchema.partial();
exports.clientStatusSchema = zod_1.z.object({
    isActive: zod_1.z.boolean(),
});
exports.reorderClientsSchema = zod_1.z.array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid client UUID"),
    displayOrder: zod_1.z.number().int().nonnegative("displayOrder must be a positive integer or zero"),
})).min(1, "Reorder array cannot be empty");
exports.clientQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z.string().optional().transform((val) => (val ? parseInt(val, 10) : 10)),
    search: zod_1.z.string().optional(),
    status: zod_1.z.enum(["active", "inactive", "all"]).optional().default("all"),
});
//# sourceMappingURL=client.validation.js.map