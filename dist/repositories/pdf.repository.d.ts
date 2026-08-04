import { PdfDocument } from "@prisma/client";
import { CreatePdfDocumentInput, UpdatePdfDocumentInput, PdfDocumentQueryInput, ReorderPdfDocumentInput } from "../types/pdf.types";
export declare class PdfDocumentRepository {
    static findActiveDocuments(): Promise<PdfDocument[]>;
    static findById(id: string): Promise<PdfDocument | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: PdfDocumentQueryInput): Promise<{
        documents: PdfDocument[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreatePdfDocumentInput): Promise<PdfDocument>;
    static update(id: string, data: UpdatePdfDocumentInput): Promise<PdfDocument>;
    static updateStatus(id: string, isActive: boolean): Promise<PdfDocument>;
    static reorder(items: ReorderPdfDocumentInput[]): Promise<void>;
    static delete(id: string): Promise<PdfDocument>;
    static getStats(): Promise<{
        total: number;
        active: number;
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
//# sourceMappingURL=pdf.repository.d.ts.map