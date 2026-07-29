import { z } from "zod";
export declare const socialPlatformEnum: z.ZodEnum<{
    FACEBOOK: "FACEBOOK";
    INSTAGRAM: "INSTAGRAM";
    TWITTER: "TWITTER";
    LINKEDIN: "LINKEDIN";
    TIKTOK: "TIKTOK";
    YOUTUBE: "YOUTUBE";
}>;
export declare const createSocialLinkSchema: z.ZodObject<{
    platform: z.ZodEnum<{
        FACEBOOK: "FACEBOOK";
        INSTAGRAM: "INSTAGRAM";
        TWITTER: "TWITTER";
        LINKEDIN: "LINKEDIN";
        TIKTOK: "TIKTOK";
        YOUTUBE: "YOUTUBE";
    }>;
    url: z.ZodString;
    displayOrder: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export declare const updateSocialLinkSchema: z.ZodObject<{
    platform: z.ZodOptional<z.ZodEnum<{
        FACEBOOK: "FACEBOOK";
        INSTAGRAM: "INSTAGRAM";
        TWITTER: "TWITTER";
        LINKEDIN: "LINKEDIN";
        TIKTOK: "TIKTOK";
        YOUTUBE: "YOUTUBE";
    }>>;
    url: z.ZodOptional<z.ZodString>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const socialStatusSchema: z.ZodObject<{
    isActive: z.ZodBoolean;
}, z.core.$strip>;
export declare const reorderSocialSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
export declare const socialQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    platform: z.ZodOptional<z.ZodEnum<{
        FACEBOOK: "FACEBOOK";
        INSTAGRAM: "INSTAGRAM";
        TWITTER: "TWITTER";
        LINKEDIN: "LINKEDIN";
        TIKTOK: "TIKTOK";
        YOUTUBE: "YOUTUBE";
    }>>;
    status: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        active: "active";
        inactive: "inactive";
        all: "all";
    }>>>;
}, z.core.$strip>;
//# sourceMappingURL=social.validation.d.ts.map