import { Request } from "express";
import { ContactRepository } from "../repositories/contact.repository";
import { PaginationMeta } from "../helpers/response.helper";
import { CreateContactInput, ContactQueryInput } from "../types/communication.types";
import { ContactStatus } from "@prisma/client";
export declare class ContactService {
    static submitContact(data: CreateContactInput, req: Request): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        phone: string;
        sector: import(".prisma/client").$Enums.ContactSector;
        details: string;
    }>;
    static getAdminContacts(query: ContactQueryInput): Promise<{
        contacts: Awaited<ReturnType<typeof ContactRepository.findManyWithPagination>>["contacts"];
        pagination: PaginationMeta;
    }>;
    static getContactById(id: string, adminId: string, req: Request): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        phone: string;
        sector: import(".prisma/client").$Enums.ContactSector;
        details: string;
    }>;
    static updateStatus(id: string, status: ContactStatus, adminId: string, req: Request): Promise<{
        name: string;
        id: string;
        email: string;
        createdAt: Date;
        status: import(".prisma/client").$Enums.ContactStatus;
        phone: string;
        sector: import(".prisma/client").$Enums.ContactSector;
        details: string;
    }>;
    static bulkUpdateStatus(ids: string[], status: ContactStatus, adminId: string, req: Request): Promise<import(".prisma/client").Prisma.BatchPayload>;
    static deleteContact(id: string, adminId: string, req: Request): Promise<void>;
    static getStats(): Promise<{
        totalContacts: number;
        newContacts: number;
        readContacts: number;
        archivedContacts: number;
        mostSelectedSector: string | null;
    }>;
}
//# sourceMappingURL=contact.service.d.ts.map