import { z } from "zod";
export declare const createGalleryImageSchema: z.ZodObject<{
    imageUrl: z.ZodString;
    cloudinaryId: z.ZodString;
    caption: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
}, z.core.$strip>;
export declare const updateGalleryImageSchema: z.ZodObject<{
    imageUrl: z.ZodOptional<z.ZodString>;
    cloudinaryId: z.ZodOptional<z.ZodString>;
    caption: z.ZodOptional<z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>>;
    displayOrder: z.ZodOptional<z.ZodOptional<z.ZodCoercedNumber<unknown>>>;
}, z.core.$strip>;
export declare const bulkCreateGalleryImageSchema: z.ZodObject<{
    images: z.ZodArray<z.ZodObject<{
        imageUrl: z.ZodString;
        cloudinaryId: z.ZodString;
        caption: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        displayOrder: z.ZodOptional<z.ZodCoercedNumber<unknown>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export declare const bulkDeleteGalleryImagesSchema: z.ZodObject<{
    ids: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
export declare const reorderGalleryImagesSchema: z.ZodArray<z.ZodObject<{
    id: z.ZodString;
    displayOrder: z.ZodNumber;
}, z.core.$strip>>;
export declare const createGalleryVideoSchema: z.ZodObject<{
    youtubeUrl: z.ZodString;
    title: z.ZodString;
}, z.core.$strip>;
export declare const updateGalleryVideoSchema: z.ZodObject<{
    youtubeUrl: z.ZodOptional<z.ZodString>;
    title: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const galleryQuerySchema: z.ZodObject<{
    page: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    limit: z.ZodPipe<z.ZodOptional<z.ZodString>, z.ZodTransform<number, string | undefined>>;
    search: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=gallery.validation.d.ts.map