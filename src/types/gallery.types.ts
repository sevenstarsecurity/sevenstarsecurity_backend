import { GalleryImage, GalleryVideo } from "@prisma/client";

// ── Enums & Future Media Types ──────────────────────────────────────────────────

export type MediaType = "IMAGE" | "VIDEO" | "DOCUMENT" | "PDF";

export interface MediaCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface MediaAlbum {
  id: string;
  title: string;
  slug: string;
  coverImageUrl?: string;
  category?: MediaCategory;
}

export interface MediaTag {
  id: string;
  name: string;
  slug: string;
}

// ── Input DTOs ─────────────────────────────────────────────────────────────────

export interface CreateGalleryImageInput {
  imageUrl: string;
  cloudinaryId: string;
  caption?: string;
  displayOrder?: number;
}

export interface BulkCreateGalleryImageInput {
  images: Array<{
    imageUrl: string;
    cloudinaryId: string;
    caption?: string;
    displayOrder?: number;
  }>;
}

export interface UpdateGalleryImageInput {
  imageUrl?: string;
  cloudinaryId?: string;
  caption?: string;
  displayOrder?: number;
}

export interface ReorderGalleryImageInput {
  id: string;
  displayOrder: number;
}

export interface BulkDeleteGalleryImagesInput {
  ids: string[];
}

export interface CreateGalleryVideoInput {
  youtubeUrl: string;
  title: string;
}

export interface UpdateGalleryVideoInput {
  youtubeUrl?: string;
  title?: string;
}

export interface GalleryQueryInput {
  page?: number;
  limit?: number;
  search?: string;
}

// ── Statistics Response Type ───────────────────────────────────────────────────

export interface GalleryStats {
  totalImages: number;
  totalVideos: number;
  cloudinaryStorageUsed: string | number;
  newestUpload: Date | null;
  oldestUpload: Date | null;
}

// ── Entity Responses ───────────────────────────────────────────────────────────

export type GalleryImageResponse = GalleryImage;
export type GalleryVideoResponse = GalleryVideo;
