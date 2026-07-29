import { z } from "zod";
export declare const subscribeNewsletterSchema: z.ZodObject<{
    email: z.ZodString;
}, z.core.$strip>;
export declare const unsubscribeNewsletterSchema: z.ZodObject<{
    unsubscribeToken: z.ZodString;
}, z.core.$strip>;
export declare const verifyUnsubscribeSchema: z.ZodObject<{
    token: z.ZodString;
}, z.core.$strip>;
export declare const newsletterQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        unsubscribed: "unsubscribed";
        all: "all";
        subscribed: "subscribed";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=newsletter.validation.d.ts.map