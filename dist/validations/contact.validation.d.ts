import { z } from "zod";
export declare const createContactSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    phone: z.ZodString;
    sector: z.ZodEnum<{
        BANKING: "BANKING";
        CORPORATE: "CORPORATE";
        HOTEL: "HOTEL";
        HOSPITAL: "HOSPITAL";
        NGO: "NGO";
        EDUCATION: "EDUCATION";
        RESIDENTIAL: "RESIDENTIAL";
        OTHER: "OTHER";
    }>;
    details: z.ZodString;
}, z.core.$strip>;
export declare const updateContactStatusSchema: z.ZodObject<{
    status: z.ZodEnum<{
        NEW: "NEW";
        READ: "READ";
        ARCHIVED: "ARCHIVED";
    }>;
}, z.core.$strip>;
export declare const bulkUpdateContactStatusSchema: z.ZodObject<{
    ids: z.ZodArray<z.ZodString>;
    status: z.ZodEnum<{
        NEW: "NEW";
        READ: "READ";
        ARCHIVED: "ARCHIVED";
    }>;
}, z.core.$strip>;
export declare const contactQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    sector: z.ZodOptional<z.ZodEnum<{
        BANKING: "BANKING";
        CORPORATE: "CORPORATE";
        HOTEL: "HOTEL";
        HOSPITAL: "HOSPITAL";
        NGO: "NGO";
        EDUCATION: "EDUCATION";
        RESIDENTIAL: "RESIDENTIAL";
        OTHER: "OTHER";
    }>>;
    status: z.ZodDefault<z.ZodOptional<z.ZodUnion<readonly [z.ZodEnum<{
        NEW: "NEW";
        READ: "READ";
        ARCHIVED: "ARCHIVED";
    }>, z.ZodLiteral<"all">]>>>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=contact.validation.d.ts.map