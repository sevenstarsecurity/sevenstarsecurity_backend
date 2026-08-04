import { Staff } from "@prisma/client";
import { CreateStaffInput, UpdateStaffInput, StaffQueryInput, ReorderStaffItemInput } from "../types/staff.types";
export declare class StaffRepository {
    /**
     * Returns all active staff members ordered by displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static findActiveStaff(): Promise<Staff[]>;
    static findById(id: string): Promise<Staff | null>;
    /**
     * Finds a staff member matching the given name.
     * Excludes the record identified by `excludeId` to support update duplicate checks.
     */
    static findByName(name: string, excludeId?: string): Promise<Staff | null>;
    /**
     * Finds a staff member with the given displayOrder.
     * Excludes `excludeId` for update safety.
     */
    static findByDisplayOrder(order: number, excludeId?: string): Promise<Staff | null>;
    /**
     * Returns the highest displayOrder value, or 0 if none exist.
     */
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: StaffQueryInput): Promise<{
        staff: Staff[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateStaffInput): Promise<Staff>;
    static update(id: string, data: UpdateStaffInput): Promise<Staff>;
    static updateStatus(id: string, isActive: boolean): Promise<Staff>;
    /**
     * Atomically updates displayOrder for multiple staff members using a Prisma transaction.
     */
    static reorder(items: ReorderStaffItemInput[]): Promise<void>;
    static delete(id: string): Promise<Staff>;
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