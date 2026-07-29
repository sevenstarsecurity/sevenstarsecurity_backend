import { VigilanceImage } from "@prisma/client";
import { CreateVigilanceImageInput, UpdateVigilanceImageInput, VigilanceQueryInput, ReorderVigilanceItemInput } from "../types/vigilance.types";
export declare class VigilanceRepository {
    /**
     * Returns all active vigilance images ordered by displayOrder ASC.
     */
    static findActiveImages(): Promise<VigilanceImage[]>;
    static findById(id: string): Promise<VigilanceImage | null>;
    static findByDisplayOrder(order: number, excludeId?: string): Promise<VigilanceImage | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static countActiveImages(excludeId?: string): Promise<number>;
    static findManyWithPagination(query: VigilanceQueryInput): Promise<{
        images: VigilanceImage[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateVigilanceImageInput): Promise<VigilanceImage>;
    static update(id: string, data: UpdateVigilanceImageInput): Promise<VigilanceImage>;
    static updateStatus(id: string, isActive: boolean): Promise<VigilanceImage>;
    static reorder(items: ReorderVigilanceItemInput[]): Promise<void>;
    static delete(id: string): Promise<VigilanceImage>;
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
//# sourceMappingURL=vigilance.repository.d.ts.map