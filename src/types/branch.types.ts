import { Branch, BranchStaff } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateBranchInput {
  name: string;
  address: string;
  phone?: string;
  mobile?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateBranchInput {
  name?: string;
  address?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  googleMapsUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface BranchQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | "all";
}

export interface ReorderBranchItemInput {
  id: string;
  displayOrder: number;
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type BranchResponse = Branch & { staffMembers?: BranchStaff[] };
