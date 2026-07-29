import { z } from "zod";
export declare const createLeaderSchema: z.ZodObject<{
    name: z.ZodString;
    role: z.ZodString;
    message: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    imageUrl: z.ZodString;
    cloudinaryId: z.ZodString;
    displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    isActive: z.ZodOptional<z.ZodCoercedBoolean<unknown>>;
}, z.core.$strip>;
export declare const updateLeaderSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    role: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>>;
    imageUrl: z.ZodOptional<z.ZodString>;
    cloudinaryId: z.ZodOptional<z.ZodString>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodCoercedBoolean<unknown>>>;
}, z.core.$strip>;
export declare const leaderStatusSchema: z.ZodObject<{
    isActive: z.ZodBoolean;
}, z.core.$strip>;
export declare const reorderLeadersSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
export declare const leaderQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
        all: "all";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=leadership.validation.d.ts.map