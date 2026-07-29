import { Request } from "express";
import { BranchStaff } from "@prisma/client";
import { CreateStaffInput, UpdateStaffInput, ReorderStaffItemInput } from "../types/staff.types";
export declare class StaffService {
    static getStaffByBranchId(branchId: string): Promise<BranchStaff[]>;
    static getStaffById(branchId: string, staffId: string): Promise<BranchStaff>;
    static createStaff(branchId: string, input: CreateStaffInput, adminId: string, req: Request): Promise<BranchStaff>;
    static updateStaff(branchId: string, staffId: string, input: UpdateStaffInput, adminId: string, req: Request): Promise<BranchStaff>;
    static updateStaffStatus(branchId: string, staffId: string, isActive: boolean, adminId: string, req: Request): Promise<BranchStaff>;
    static reorderStaff(branchId: string, items: ReorderStaffItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteStaff(branchId: string, staffId: string, adminId: string, req: Request): Promise<BranchStaff>;
}
//# sourceMappingURL=staff.service.d.ts.map