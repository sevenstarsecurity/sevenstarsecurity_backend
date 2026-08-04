import { z } from "zod";
export declare const createBranchStaffSchema: z.ZodObject<{
    branchId: z.ZodString;
    name: z.ZodString;
    designation: z.ZodString;
    displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    isActive: z.ZodOptional<z.ZodCoercedBoolean<unknown>>;
}, z.core.$strip>;
export declare const updateBranchStaffSchema: z.ZodObject<{
    branchId: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodCoercedBoolean<unknown>>>;
}, z.core.$strip>;
export declare const branchStaffStatusSchema: z.ZodObject<{
    isActive: z.ZodCoercedBoolean<unknown>;
}, z.core.$strip>;
export declare const reorderBranchStaffSchema: z.ZodObject<{
    orderedIds: z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        displayOrder: z.ZodNumber;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const branchStaffQuerySchema: z.ZodObject<{
    branchId: z.ZodOptional<z.ZodString>;
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
        all: "all";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=branch-staff.validation.d.ts.map