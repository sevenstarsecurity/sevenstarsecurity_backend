"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.galleryQuerySchema = exports.updateGalleryVideoSchema = exports.createGalleryVideoSchema = exports.reorderGalleryImagesSchema = exports.bulkDeleteGalleryImagesSchema = exports.bulkCreateGalleryImageSchema = exports.updateGalleryImageSchema = exports.createGalleryImageSchema = void 0;
const zod_1 = require("zod");
// YouTube URL Regex: validates both standard (youtube.com/watch?v=...) and shortened (youtu.be/...) URLs
const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;
// ── Image Validation Schemas ───────────────────────────────────────────────────
exports.createGalleryImageSchema = zod_1.z.object({
    imageUrl: zod_1.z.string().url("imageUrl must be a valid Cloudinary URL"),
    cloudinaryId: zod_1.z.string().min(1, "cloudinaryId is required"),
    caption: zod_1.z
        .string()
        .max(500, "Caption cannot exceed 500 characters")
        .optional()
        .or(zod_1.z.literal("")),
    displayOrder: zod_1.z.coerce
        .number()
        .int()
        .positive("displayOrder must be a positive integer")
        .optional(),
});
exports.updateGalleryImageSchema = exports.createGalleryImageSchema.partial();
exports.bulkCreateGalleryImageSchema = zod_1.z.object({
    images: zod_1.z
        .array(exports.createGalleryImageSchema)
        .min(1, "At least 1 image is required for bulk upload")
        .max(50, "Bulk upload cannot exceed 50 images at once"),
});
exports.bulkDeleteGalleryImagesSchema = zod_1.z.object({
    ids: zod_1.z
        .array(zod_1.z.string().uuid("Invalid image UUID"))
        .min(1, "At least 1 image ID is required for bulk deletion"),
});
exports.reorderGalleryImagesSchema = zod_1.z
    .array(zod_1.z.object({
    id: zod_1.z.string().uuid("Invalid image UUID"),
    displayOrder: zod_1.z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
}))
    .min(1, "Reorder array cannot be empty");
// ── Video Validation Schemas ───────────────────────────────────────────────────
exports.createGalleryVideoSchema = zod_1.z.object({
    youtubeUrl: zod_1.z
        .string()
        .url("youtubeUrl must be a valid URL")
        .regex(YOUTUBE_URL_REGEX, "youtubeUrl must be a valid YouTube URL (youtube.com or youtu.be)"),
    title: zod_1.z
        .string()
        .min(3, "Title must be at least 3 characters")
        .max(200, "Title cannot exceed 200 characters")
        .trim(),
});
exports.updateGalleryVideoSchema = exports.createGalleryVideoSchema.partial();
// ── Query / Filter Schema ──────────────────────────────────────────────────────
exports.galleryQuerySchema = zod_1.z.object({
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 1)),
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? parseInt(val, 10) : 10)),
    search: zod_1.z.string().optional(),
});
//# sourceMappingURL=gallery.validation.js.map