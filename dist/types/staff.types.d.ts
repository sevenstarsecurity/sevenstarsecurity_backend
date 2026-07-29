import { BranchStaff } from "@prisma/client";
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
export type StaffResponse = BranchStaff;
//# sourceMappingURL=staff.types.d.ts.map