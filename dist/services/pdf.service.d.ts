import { Request } from "express";
import { PdfDocument } from "@prisma/client";
import { CreatePdfDocumentInput, UpdatePdfDocumentInput, PdfDocumentQueryInput, ReorderPdfDocumentInput } from "../types/pdf.types";
export declare class PdfDocumentService {
    /**
     * Returns all active PDF documents ordered by displayOrder ASC.
     * Used by the public-facing website — no authentication required.
     */
    static getActiveDocuments(): Promise<PdfDocument[]>;
    /**
     * Resolves the forced-download Google Drive link for the given PDF document.
     * Only active documents can be downloaded publicly.
     */
    static getDownloadLink(id: string): Promise<{
        document: PdfDocument;
        downloadUrl: string;
    }>;
    static getAdminDocuments(query: PdfDocumentQueryInput): Promise<{
        documents: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            title: string;
            description: string | null;
            fileUrl: string;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getDocumentById(id: string): Promise<PdfDocument>;
    static createDocument(input: CreatePdfDocumentInput, adminId: string, req: Request): Promise<PdfDocument>;
    static updateDocument(id: string, input: UpdatePdfDocumentInput, adminId: string, req: Request): Promise<PdfDocument>;
    static updateDocumentStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<PdfDocument>;
    static reorderDocuments(items: ReorderPdfDocumentInput[], adminId: string, req: Request): Promise<void>;
    static deleteDocument(id: string, adminId: string, req: Request): Promise<PdfDocument>;
    static getDocumentStats(): Promise<{
        total: number;
        active: number;
    }>;
}
//# sourceMappingURL=pdf.service.d.ts.map