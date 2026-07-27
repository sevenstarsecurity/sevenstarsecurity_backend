import { LeadershipMember, LeadershipType } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateLeaderInput {
  type: LeadershipType;
  name: string;
  role: string;
  message?: string;
  imageUrl: string;
  cloudinaryId: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateLeaderInput {
  name?: string;
  role?: string;
  message?: string;
  imageUrl?: string;
  cloudinaryId?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface LeaderQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | "all";
}

export interface ReorderLeaderItemInput {
  id: string;
  displayOrder: number;
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type LeaderResponse = LeadershipMember;
