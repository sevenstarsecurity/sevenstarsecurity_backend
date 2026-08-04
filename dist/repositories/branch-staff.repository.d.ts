import { BranchStaff } from "@prisma/client";
import { CreateBranchStaffInput, UpdateBranchStaffInput, BranchStaffQueryInput, ReorderBranchStaffItemInput } from "../types/branch-staff.types";
export declare class BranchStaffRepository {
    /**
     * Returns all active branch staff ordered by branchId, then displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static findActiveBranchStaff(): Promise<BranchStaff[]>;
    /**
     * Returns all active staff for a specific branch.
     */
    static findActiveByBranchId(branchId: string): Promise<BranchStaff[]>;
    static findById(id: string): Promise<BranchStaff | null>;
    static findByName(name: string, branchId: string, excludeId?: string): Promise<BranchStaff | null>;
    static findHighestDisplayOrder(branchId: string): Promise<number>;
    static findManyWithPagination(query: BranchStaffQueryInput): Promise<{
        branchStaff: BranchStaff[];
        total: number;
    }>;
    static shiftDisplayOrders(branchId: string, fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateBranchStaffInput): Promise<BranchStaff>;
    static update(id: string, data: UpdateBranchStaffInput): Promise<BranchStaff>;
    static updateStatus(id: string, isActive: boolean): Promise<BranchStaff>;
    static reorder(items: ReorderBranchStaffItemInput[]): Promise<void>;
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
//# sourceMappingURL=branch-staff.repository.d.ts.map