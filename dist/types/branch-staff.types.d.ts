import { BranchStaff } from "@prisma/client";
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
export type BranchStaffResponse = BranchStaff;
//# sourceMappingURL=branch-staff.types.d.ts.map