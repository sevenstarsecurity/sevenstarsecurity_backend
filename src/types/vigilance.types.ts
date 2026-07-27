import { VigilanceImage } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateVigilanceImageInput {
  imageUrl: string;
  cloudinaryId: string;
  caption?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateVigilanceImageInput {
  imageUrl?: string;
  cloudinaryId?: string;
  caption?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface VigilanceQueryInput {
  page?: number;
  limit?: number;
  status?: "active" | "inactive" | "all";
}

export interface ReorderVigilanceItemInput {
  id: string;
  displayOrder: number;
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type VigilanceImageResponse = VigilanceImage;
