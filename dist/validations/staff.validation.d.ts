import { z } from "zod";
export declare const createStaffSchema: z.ZodObject<{
    name: z.ZodString;
    designation: z.ZodString;
    displayOrder: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const updateStaffSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const staffStatusSchema: z.ZodObject<{
    isActive: z.ZodBoolean;
}, z.core.$strip>;
export declare const reorderStaffSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
//# sourceMappingURL=staff.validation.d.ts.map