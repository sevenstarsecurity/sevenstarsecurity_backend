import { LeadershipMember, LeadershipType } from "@prisma/client";
import { CreateLeaderInput, UpdateLeaderInput, LeaderQueryInput, ReorderLeaderItemInput } from "../types/leadership.types";
export declare class LeadershipRepository {
    /**
     * Returns all active leaders of the given type, ordered by displayOrder ASC.
     * Used by the public-facing API — no authentication required.
     */
    static findActiveMembers(type: LeadershipType): Promise<LeadershipMember[]>;
    static findById(id: string): Promise<LeadershipMember | null>;
    /**
     * Finds a member matching the given name within the same type.
     * Excludes the record identified by `excludeId` to support update duplicate checks.
     */
    static findByName(type: LeadershipType, name: string, excludeId?: string): Promise<LeadershipMember | null>;
    /**
     * Finds a member with the given displayOrder within the same type.
     * Excludes `excludeId` for update safety.
     */
    static findByDisplayOrder(type: LeadershipType, order: number, excludeId?: string): Promise<LeadershipMember | null>;
    /**
     * Returns the highest displayOrder value for a given type, or 0 if none exist.
     */
    static findHighestDisplayOrder(type: LeadershipType): Promise<number>;
    /**
     * Counts the number of currently active members for a given type.
     * Used to enforce the maximum-active-leaders business rule.
     */
    static countActiveMembers(type: LeadershipType, excludeId?: string): Promise<number>;
    static findManyWithPagination(type: LeadershipType, query: LeaderQueryInput): Promise<{
        members: LeadershipMember[];
        total: number;
    }>;
    static shiftDisplayOrders(type: LeadershipType, fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateLeaderInput): Promise<LeadershipMember>;
    static update(id: string, data: UpdateLeaderInput): Promise<LeadershipMember>;
    static updateStatus(id: string, isActive: boolean): Promise<LeadershipMember>;
    /**
     * Atomically updates displayOrder for multiple members using a Prisma transaction.
     * This guarantees that partial updates are rolled back if any individual update fails.
     */
    static reorder(items: ReorderLeaderItemInput[]): Promise<void>;
    static delete(id: string): Promise<LeadershipMember>;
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
//# sourceMappingURL=leadership.repository.d.ts.map