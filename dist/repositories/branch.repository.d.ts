import { Branch } from "@prisma/client";
import { CreateBranchInput, UpdateBranchInput, BranchQueryInput, ReorderBranchItemInput } from "../types/branch.types";
export declare class BranchRepository {
    /**
     * Returns all active branches ordered by displayOrder ASC,
     * including active staff members ordered by displayOrder ASC.
     */
    static findActiveBranches(): Promise<Branch[]>;
    /**
     * Returns an active branch by ID including active staff members.
     */
    static findActiveBranchById(id: string): Promise<Branch | null>;
    static findById(id: string, includeStaff?: boolean): Promise<Branch | null>;
    static findByName(name: string, excludeId?: string): Promise<Branch | null>;
    static findByDisplayOrder(order: number, excludeId?: string): Promise<Branch | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: BranchQueryInput): Promise<{
        branches: Branch[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateBranchInput): Promise<Branch>;
    static update(id: string, data: UpdateBranchInput): Promise<Branch>;
    static updateStatus(id: string, isActive: boolean): Promise<Branch>;
    static reorder(items: ReorderBranchItemInput[]): Promise<void>;
    static delete(id: string): Promise<Branch>;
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
//# sourceMappingURL=branch.repository.d.ts.map