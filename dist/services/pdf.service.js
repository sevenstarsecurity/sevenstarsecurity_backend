"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PdfDocumentService = void 0;
const pdf_repository_1 = require("../repositories/pdf.repository");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class PdfDocumentService {
    // ── Public APIs ───────────────────────────────────────────────────────────
    /**
     * Returns all active PDF documents ordered by displayOrder ASC.
     * Used by the public-facing website — no authentication required.
     */
    static async getActiveDocuments() {
        return pdf_repository_1.PdfDocumentRepository.findActiveDocuments();
    }
    /**
     * Resolves the forced-download Google Drive link for the given PDF document.
     * Only active documents can be downloaded publicly.
     */
    static async getDownloadLink(id) {
        const document = await pdf_repository_1.PdfDocumentRepository.findById(id);
        if (!document || !document.isActive) {
            throw new errors_1.NotFoundError(`PDF document with ID '${id}' not found or is inactive`);
        }
        return { document, downloadUrl: toGoogleDriveDownloadUrl(document.fileUrl) };
    }
    // ── Admin APIs ────────────────────────────────────────────────────────────
    static async getAdminDocuments(query) {
        const { documents, total } = await pdf_repository_1.PdfDocumentRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { documents, pagination: meta };
    }
    static async getDocumentById(id) {
        const document = await pdf_repository_1.PdfDocumentRepository.findById(id);
        if (!document)
            throw new errors_1.NotFoundError(`PDF document with ID '${id}' not found`);
        return document;
    }
    // ── Create ────────────────────────────────────────────────────────────────
    static async createDocument(input, adminId, req) {
        // 1. Resolve display order — auto-assign if not provided
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await pdf_repository_1.PdfDocumentRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await pdf_repository_1.PdfDocumentRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 2. Persist to database
        const newDocument = await pdf_repository_1.PdfDocumentRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 3. Write activity log
        await pdf_repository_1.PdfDocumentRepository.writeActivityLog({
            adminId,
            action: "PDF_DOCUMENT_CREATE",
            entity: "PdfDocument",
            entityId: newDocument.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newDocument,
        });
        return newDocument;
    }
    // ── Update ────────────────────────────────────────────────────────────────
    static async updateDocument(id, input, adminId, req) {
        const existingDocument = await this.getDocumentById(id);
        // 1. Shift display orders if changing
        if (input.displayOrder !== undefined &&
            input.displayOrder !== existingDocument.displayOrder) {
            const oldOrder = existingDocument.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await pdf_repository_1.PdfDocumentRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await pdf_repository_1.PdfDocumentRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 2. Persist changes
        const updatedDocument = await pdf_repository_1.PdfDocumentRepository.update(id, input);
        // 3. Write activity log
        await pdf_repository_1.PdfDocumentRepository.writeActivityLog({
            adminId,
            action: "PDF_DOCUMENT_UPDATE",
            entity: "PdfDocument",
            entityId: updatedDocument.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingDocument,
            newData: updatedDocument,
        });
        return updatedDocument;
    }
    // ── Status Toggle ─────────────────────────────────────────────────────────
    static async updateDocumentStatus(id, isActive, adminId, req) {
        const existingDocument = await this.getDocumentById(id);
        const updatedDocument = await pdf_repository_1.PdfDocumentRepository.updateStatus(id, isActive);
        const action = isActive ? "PDF_DOCUMENT_ENABLE" : "PDF_DOCUMENT_DISABLE";
        await pdf_repository_1.PdfDocumentRepository.writeActivityLog({
            adminId,
            action,
            entity: "PdfDocument",
            entityId: updatedDocument.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingDocument.isActive },
            newData: { isActive: updatedDocument.isActive },
        });
        return updatedDocument;
    }
    // ── Reorder ───────────────────────────────────────────────────────────────
    static async reorderDocuments(items, adminId, req) {
        for (const item of items) {
            await this.getDocumentById(item.id);
        }
        await pdf_repository_1.PdfDocumentRepository.reorder(items);
        await pdf_repository_1.PdfDocumentRepository.writeActivityLog({
            adminId,
            action: "PDF_DOCUMENT_REORDER",
            entity: "PdfDocument",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    // ── Delete ────────────────────────────────────────────────────────────────
    static async deleteDocument(id, adminId, req) {
        const existingDocument = await this.getDocumentById(id);
        const deletedDocument = await pdf_repository_1.PdfDocumentRepository.delete(id);
        await pdf_repository_1.PdfDocumentRepository.writeActivityLog({
            adminId,
            action: "PDF_DOCUMENT_DELETE",
            entity: "PdfDocument",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingDocument,
        });
        return deletedDocument;
    }
    // ── Statistics ────────────────────────────────────────────────────────────
    static async getDocumentStats() {
        return pdf_repository_1.PdfDocumentRepository.getStats();
    }
}
exports.PdfDocumentService = PdfDocumentService;
/**
 * Converts a public Google Drive link into a direct, forced-download URL.
 * Handles the common share-link formats:
 *   - https://drive.google.com/file/d/<ID>/view?usp=sharing
 *   - https://drive.google.com/open?id=<ID>
 *   - https://drive.google.com/uc?export=download&id=<ID>
 * Falls back to the original URL if the file ID cannot be extracted.
 */
function toGoogleDriveDownloadUrl(url) {
    const id = extractGoogleDriveFileId(url);
    return id ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}` : url;
}
function extractGoogleDriveFileId(url) {
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch)
        return fileMatch[1];
    const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch)
        return idMatch[1];
    const openMatch = url.match(/\/open\?id=([a-zA-Z0-9_-]+)/);
    if (openMatch)
        return openMatch[1];
    return null;
}
//# sourceMappingURL=pdf.service.js.map