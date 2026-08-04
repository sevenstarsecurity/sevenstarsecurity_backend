import { PdfDocument } from "@prisma/client";

// ── Input DTOs ─────────────────────────────────────────────────────────────────

export interface CreatePdfDocumentInput {
  title: string;
  description?: string;
  fileUrl: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdatePdfDocumentInput {
  title?: string;
  description?: string;
  fileUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ReorderPdfDocumentInput {
  id: string;
  displayOrder: number;
}

export interface PdfDocumentQueryInput {
  page?: number;
  limit?: number;
  search?: string;
  status?: "active" | "inactive" | "all";
}

// ── Entity Responses ───────────────────────────────────────────────────────────

export type PdfDocumentResponse = PdfDocument;
