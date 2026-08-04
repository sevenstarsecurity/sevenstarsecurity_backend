import { Request } from "express";
import { BranchStaff } from "@prisma/client";
import { CreateBranchStaffInput, UpdateBranchStaffInput, BranchStaffQueryInput, ReorderBranchStaffItemInput } from "../types/branch-staff.types";
export declare class BranchStaffService {
    /**
     * Returns all active branch staff members, ordered by branchId and displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static getActiveBranchStaff(): Promise<BranchStaff[]>;
    /**
     * Returns all active staff members belonging to a specific branch.
     */
    static getActiveStaffByBranch(branchId: string): Promise<BranchStaff[]>;
    static getAdminBranchStaff(query: BranchStaffQueryInput): Promise<{
        branchStaff: {
            name: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            branchId: string;
            designation: string;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getBranchStaffById(id: string): Promise<BranchStaff>;
    static createBranchStaff(input: CreateBranchStaffInput, adminId: string, req: Request): Promise<BranchStaff>;
    static updateBranchStaff(id: string, input: UpdateBranchStaffInput, adminId: string, req: Request): Promise<BranchStaff>;
    static updateBranchStaffStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<BranchStaff>;
    static reorderBranchStaff(items: ReorderBranchStaffItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteBranchStaff(id: string, adminId: string, req: Request): Promise<BranchStaff>;
}
//# sourceMappingURL=branch-staff.service.d.ts.map