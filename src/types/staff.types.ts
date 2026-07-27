import { BranchStaff } from "@prisma/client";

// ── Input Types ────────────────────────────────────────────────────────────────

export interface CreateStaffInput {
  name: string;
  designation: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateStaffInput {
  name?: string;
  designation?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ReorderStaffItemInput {
  id: string;
  displayOrder: number;
}

// ── Response Types ─────────────────────────────────────────────────────────────

export type StaffResponse = BranchStaff;
