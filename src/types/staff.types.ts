import { Staff } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateStaffInput {
  name: string;
  role: string;
  imageUrl: string;
  cloudinaryId: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateStaffInput {
  name?: string;
  role?: string;
  imageUrl?: string;
  cloudinaryId?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ReorderStaffItemInput {
  id: string;
  displayOrder: number;
}

export interface StaffQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | "all";
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type StaffResponse = Staff;
