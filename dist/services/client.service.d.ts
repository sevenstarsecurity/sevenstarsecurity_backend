import { Request } from "express";
import { Client } from "@prisma/client";
import { CreateClientInput, UpdateClientInput, ClientQueryInput, ReorderItemInput } from "../types/client.types";
export declare class ClientService {
    static getActiveClients(): Promise<Client[]>;
    static getAdminClients(query: ClientQueryInput): Promise<{
        clients: {
            name: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            logoUrl: string;
            cloudinaryId: string;
            websiteUrl: string | null;
            displayOrder: number;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getClientById(id: string): Promise<Client>;
    static createClient(input: CreateClientInput, adminId: string, req: Request): Promise<Client>;
    static updateClient(id: string, input: UpdateClientInput, adminId: string, req: Request): Promise<Client>;
    static updateClientStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<Client>;
    static reorderClients(items: ReorderItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteClient(id: string, adminId: string, req: Request): Promise<Client>;
}
//# sourceMappingURL=client.service.d.ts.map