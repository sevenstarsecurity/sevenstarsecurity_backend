import { z } from "zod";

// YouTube URL Regex: validates both standard (youtube.com/watch?v=...) and shortened (youtu.be/...) URLs
const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;

// ── Image Validation Schemas ───────────────────────────────────────────────────

export const createGalleryImageSchema = z.object({
  imageUrl: z.string().url("imageUrl must be a valid Cloudinary URL"),
  cloudinaryId: z.string().min(1, "cloudinaryId is required"),
  caption: z
    .string()
    .max(500, "Caption cannot exceed 500 characters")
    .optional()
    .or(z.literal("")),
  displayOrder: z.coerce
    .number()
    .int()
    .positive("displayOrder must be a positive integer")
    .optional(),
});

export const updateGalleryImageSchema = createGalleryImageSchema.partial();

export const bulkCreateGalleryImageSchema = z.object({
  images: z
    .array(createGalleryImageSchema)
    .min(1, "At least 1 image is required for bulk upload")
    .max(50, "Bulk upload cannot exceed 50 images at once"),
});

export const bulkDeleteGalleryImagesSchema = z.object({
  ids: z
    .array(z.string().uuid("Invalid image UUID"))
    .min(1, "At least 1 image ID is required for bulk deletion"),
});

export const reorderGalleryImagesSchema = z
  .array(
    z.object({
      id: z.string().uuid("Invalid image UUID"),
      displayOrder: z
        .number()
        .int()
        .positive("displayOrder must be a positive integer"),
    })
  )
  .min(1, "Reorder array cannot be empty");

// ── Video Validation Schemas ───────────────────────────────────────────────────

export const createGalleryVideoSchema = z.object({
  youtubeUrl: z
    .string()
    .url("youtubeUrl must be a valid URL")
    .regex(YOUTUBE_URL_REGEX, "youtubeUrl must be a valid YouTube URL (youtube.com or youtu.be)"),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(200, "Title cannot exceed 200 characters")
    .trim(),
});

export const updateGalleryVideoSchema = createGalleryVideoSchema.partial();

// ── Query / Filter Schema ──────────────────────────────────────────────────────

export const galleryQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 10)),
  search: z.string().optional(),
});
