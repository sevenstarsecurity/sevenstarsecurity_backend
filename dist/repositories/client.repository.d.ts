import { Client } from "@prisma/client";
import { CreateClientInput, UpdateClientInput, ClientQueryInput, ReorderItemInput } from "../types/client.types";
export declare class ClientRepository {
    static findActiveClients(): Promise<Client[]>;
    static findById(id: string): Promise<Client | null>;
    static findByName(name: string, excludeId?: string): Promise<Client | null>;
    static findByDisplayOrder(order: number, excludeId?: string): Promise<Client | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: ClientQueryInput): Promise<{
        clients: Client[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateClientInput): Promise<Client>;
    static update(id: string, data: UpdateClientInput): Promise<Client>;
    static updateStatus(id: string, isActive: boolean): Promise<Client>;
    static reorder(items: ReorderItemInput[]): Promise<void>;
    static delete(id: string): Promise<Client>;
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
//# sourceMappingURL=client.repository.d.ts.map