import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { PdfDocumentService } from "@/services/pdf.service";
import { validateBody, validateQuery } from "@/validation";
import {
  createPdfDocumentSchema,
  updatePdfDocumentSchema,
  updatePdfStatusSchema,
  reorderPdfDocumentsSchema,
  pdfDocumentQuerySchema,
} from "@/validations/pdf.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, pdfDocumentQuerySchema);
  const result = await PdfDocumentService.getAdminDocuments(q);
  return ResponseHelper.pagination(result.documents, result.pagination, "PDF documents retrieved");
}));

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await PdfDocumentService.getDocumentStats();
  return ResponseHelper.success(stats, "PDF statistics retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createPdfDocumentSchema);
  const document = await PdfDocumentService.createDocument(body, (req as any).user.sub, req);
  return ResponseHelper.created(document, "PDF document created");
}));

router.put("/reorder", asyncHandler(async (req) => {
  const items = await validateBody(req, reorderPdfDocumentsSchema);
  await PdfDocumentService.reorderDocuments(items, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "PDF documents reordered");
}));

router.get("/:id", asyncHandler(async (req) => {
  const document = await PdfDocumentService.getDocumentById(req.params.id);
  return ResponseHelper.success(document, "PDF document retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updatePdfDocumentSchema);
  const document = await PdfDocumentService.updateDocument(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(document, "PDF document updated");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const body = await validateBody(req, updatePdfStatusSchema);
  const document = await PdfDocumentService.updateDocumentStatus(req.params.id, body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(document, "PDF document status updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await PdfDocumentService.deleteDocument(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("PDF document deleted");
}));

export { router };