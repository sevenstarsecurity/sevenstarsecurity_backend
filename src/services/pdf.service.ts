import { Request } from "express";
import { PdfDocument } from "@prisma/client";
import { PdfDocumentRepository } from "@/repositories/pdf.repository";
import {
  CreatePdfDocumentInput,
  UpdatePdfDocumentInput,
  PdfDocumentQueryInput,
  ReorderPdfDocumentInput,
} from "@/types/pdf.types";
import { NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class PdfDocumentService {
  // ── Public APIs ───────────────────────────────────────────────────────────

  /**
   * Returns all active PDF documents ordered by displayOrder ASC.
   * Used by the public-facing website — no authentication required.
   */
  public static async getActiveDocuments(): Promise<PdfDocument[]> {
    return PdfDocumentRepository.findActiveDocuments();
  }

  /**
   * Resolves the forced-download Google Drive link for the given PDF document.
   * Only active documents can be downloaded publicly.
   */
  public static async getDownloadLink(id: string): Promise<{ document: PdfDocument; downloadUrl: string }> {
    const document = await PdfDocumentRepository.findById(id);
    if (!document || !document.isActive) {
      throw new NotFoundError(`PDF document with ID '${id}' not found or is inactive`);
    }
    return { document, downloadUrl: toGoogleDriveDownloadUrl(document.fileUrl) };
  }

  // ── Admin APIs ────────────────────────────────────────────────────────────

  public static async getAdminDocuments(query: PdfDocumentQueryInput) {
    const { documents, total } = await PdfDocumentRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { documents, pagination: meta };
  }

  public static async getDocumentById(id: string): Promise<PdfDocument> {
    const document = await PdfDocumentRepository.findById(id);
    if (!document) throw new NotFoundError(`PDF document with ID '${id}' not found`);
    return document;
  }

  // ── Create ────────────────────────────────────────────────────────────────

  public static async createDocument(
    input: CreatePdfDocumentInput,
    adminId: string,
    req: Request
  ): Promise<PdfDocument> {
    // 1. Resolve display order — auto-assign if not provided
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await PdfDocumentRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await PdfDocumentRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 2. Persist to database
    const newDocument = await PdfDocumentRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 3. Write activity log
    await PdfDocumentRepository.writeActivityLog({
      adminId,
      action: "PDF_DOCUMENT_CREATE",
      entity: "PdfDocument",
      entityId: newDocument.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newDocument,
    });

    return newDocument;
  }

  // ── Update ────────────────────────────────────────────────────────────────

  public static async updateDocument(
    id: string,
    input: UpdatePdfDocumentInput,
    adminId: string,
    req: Request
  ): Promise<PdfDocument> {
    const existingDocument = await this.getDocumentById(id);

    // 1. Shift display orders if changing
    if (
      input.displayOrder !== undefined &&
      input.displayOrder !== existingDocument.displayOrder
    ) {
      const oldOrder = existingDocument.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await PdfDocumentRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await PdfDocumentRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 2. Persist changes
    const updatedDocument = await PdfDocumentRepository.update(id, input);

    // 3. Write activity log
    await PdfDocumentRepository.writeActivityLog({
      adminId,
      action: "PDF_DOCUMENT_UPDATE",
      entity: "PdfDocument",
      entityId: updatedDocument.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingDocument,
      newData: updatedDocument,
    });

    return updatedDocument;
  }

  // ── Status Toggle ─────────────────────────────────────────────────────────

  public static async updateDocumentStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<PdfDocument> {
    const existingDocument = await this.getDocumentById(id);

    const updatedDocument = await PdfDocumentRepository.updateStatus(id, isActive);
    const action = isActive ? "PDF_DOCUMENT_ENABLE" : "PDF_DOCUMENT_DISABLE";

    await PdfDocumentRepository.writeActivityLog({
      adminId,
      action,
      entity: "PdfDocument",
      entityId: updatedDocument.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingDocument.isActive },
      newData: { isActive: updatedDocument.isActive },
    });

    return updatedDocument;
  }

  // ── Reorder ───────────────────────────────────────────────────────────────

  public static async reorderDocuments(
    items: ReorderPdfDocumentInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    for (const item of items) {
      await this.getDocumentById(item.id);
    }

    await PdfDocumentRepository.reorder(items);

    await PdfDocumentRepository.writeActivityLog({
      adminId,
      action: "PDF_DOCUMENT_REORDER",
      entity: "PdfDocument",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  public static async deleteDocument(
    id: string,
    adminId: string,
    req: Request
  ): Promise<PdfDocument> {
    const existingDocument = await this.getDocumentById(id);

    const deletedDocument = await PdfDocumentRepository.delete(id);

    await PdfDocumentRepository.writeActivityLog({
      adminId,
      action: "PDF_DOCUMENT_DELETE",
      entity: "PdfDocument",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingDocument,
    });

    return deletedDocument;
  }

  // ── Statistics ────────────────────────────────────────────────────────────

  public static async getDocumentStats() {
    return PdfDocumentRepository.getStats();
  }
}

/**
 * Converts a public Google Drive link into a direct, forced-download URL.
 * Handles the common share-link formats:
 *   - https://drive.google.com/file/d/<ID>/view?usp=sharing
 *   - https://drive.google.com/open?id=<ID>
 *   - https://drive.google.com/uc?export=download&id=<ID>
 * Falls back to the original URL if the file ID cannot be extracted.
 */
function toGoogleDriveDownloadUrl(url: string): string {
  const id = extractGoogleDriveFileId(url);
  return id ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(id)}` : url;
}

function extractGoogleDriveFileId(url: string): string | null {
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];

  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1];

  const openMatch = url.match(/\/open\?id=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];

  return null;
}
