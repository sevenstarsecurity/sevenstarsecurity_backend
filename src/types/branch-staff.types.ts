import { BranchStaff } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateBranchStaffInput {
  branchId: string;
  name: string;
  designation: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateBranchStaffInput {
  branchId?: string;
  name?: string;
  designation?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface BranchStaffQueryInput {
  branchId?: string;
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | "all";
}

export interface ReorderBranchStaffItemInput {
  id: string;
  displayOrder: number;
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type BranchStaffResponse = BranchStaff;