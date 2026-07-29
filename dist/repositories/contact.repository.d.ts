import { ContactSubmission, ContactStatus, Prisma } from "@prisma/client";
import { CreateContactInput, ContactQueryInput } from "../types/communication.types";
export declare class ContactRepository {
    static findById(id: string): Promise<ContactSubmission | null>;
    static findManyWithPagination(query: ContactQueryInput): Promise<{
        contacts: ContactSubmission[];
        total: number;
    }>;
    static create(data: CreateContactInput): Promise<ContactSubmission>;
    static updateStatus(id: string, status: ContactStatus): Promise<ContactSubmission>;
    static bulkUpdateStatus(ids: string[], status: ContactStatus): Promise<Prisma.BatchPayload>;
    static delete(id: string): Promise<ContactSubmission>;
    static getStats(): Promise<{
        totalContacts: number;
        newContacts: number;
        readContacts: number;
        archivedContacts: number;
        mostSelectedSector: string | null;
    }>;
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
//# sourceMappingURL=contact.repository.d.ts.map