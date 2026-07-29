import { BranchStaff } from "@prisma/client";
import { CreateStaffInput, UpdateStaffInput, ReorderStaffItemInput } from "../types/staff.types";
export declare class StaffRepository {
    static findStaffByBranchId(branchId: string): Promise<BranchStaff[]>;
    static findById(id: string, branchId?: string): Promise<BranchStaff | null>;
    static findByNameInBranch(branchId: string, name: string, excludeId?: string): Promise<BranchStaff | null>;
    static findByDisplayOrderInBranch(branchId: string, order: number, excludeId?: string): Promise<BranchStaff | null>;
    static findHighestDisplayOrderInBranch(branchId: string): Promise<number>;
    static shiftDisplayOrdersInBranch(branchId: string, fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(branchId: string, data: CreateStaffInput): Promise<BranchStaff>;
    static update(id: string, data: UpdateStaffInput): Promise<BranchStaff>;
    static updateStatus(id: string, isActive: boolean): Promise<BranchStaff>;
    static reorder(items: ReorderStaffItemInput[]): Promise<void>;
    static delete(id: string): Promise<BranchStaff>;
    static writeActivityLog(data: {
        adminId?: string;
        action: string;
        entity: string;
        entityId?: string;
        ipAddress: string;
        userAgent: string;
        requestMethod: string;
        requestUrl: string;
        oldData?: any;
        newData?: any;
    }): Promise<void>;
}
//# sourceMappingURL=staff.repository.d.ts.map