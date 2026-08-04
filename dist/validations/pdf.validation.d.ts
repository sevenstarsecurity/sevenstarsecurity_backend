import { z } from "zod";
export declare const createPdfDocumentSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    fileUrl: z.ZodString;
    displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    isActive: z.ZodOptional<z.ZodCoercedBoolean<unknown>>;
}, z.core.$strip>;
export declare const updatePdfDocumentSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>>;
    fileUrl: z.ZodOptional<z.ZodString>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodCoercedBoolean<unknown>>>;
}, z.core.$strip>;
export declare const updatePdfStatusSchema: z.ZodObject<{
    isActive: z.ZodCoercedBoolean<unknown>;
}, z.core.$strip>;
export declare const reorderPdfDocumentsSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
export declare const pdfDocumentQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
        all: "all";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=pdf.validation.d.ts.map