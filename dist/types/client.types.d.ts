import { Client } from "@prisma/client";
export interface CreateClientInput {
    name: string;
    logoUrl: string;
    cloudinaryId: string;
    websiteUrl?: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface UpdateClientInput {
    name?: string;
    logoUrl?: string;
    cloudinaryId?: string;
    websiteUrl?: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface ClientQueryInput {
    page?: number;
    limit?: number;
    search?: string;
    status?: "active" | "inactive" | "all";
}
export interface ReorderItemInput {
    id: string;
    displayOrder: number;
}
export type ClientResponse = Client;
//# sourceMappingURL=client.types.d.ts.map