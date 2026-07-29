import { z } from "zod";
export declare const createClientSchema: z.ZodObject<{
    name: z.ZodString;
    logoUrl: z.ZodString;
    cloudinaryId: z.ZodString;
    websiteUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    isActive: z.ZodOptional<z.ZodCoercedBoolean<unknown>>;
}, z.core.$strip>;
export declare const updateClientSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    logoUrl: z.ZodOptional<z.ZodString>;
    cloudinaryId: z.ZodOptional<z.ZodString>;
    websiteUrl: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodCoercedBoolean<unknown>>>;
}, z.core.$strip>;
export declare const clientStatusSchema: z.ZodObject<{
    isActive: z.ZodBoolean;
}, z.core.$strip>;
export declare const reorderClientsSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
export declare const clientQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
        all: "all";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=client.validation.d.ts.map