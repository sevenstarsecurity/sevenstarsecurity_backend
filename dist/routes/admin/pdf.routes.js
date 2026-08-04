"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const pdf_service_1 = require("../../services/pdf.service");
const validation_1 = require("../../validation");
const pdf_validation_1 = require("../../validations/pdf.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, pdf_validation_1.pdfDocumentQuerySchema);
    const result = await pdf_service_1.PdfDocumentService.getAdminDocuments(q);
    return response_helper_1.ResponseHelper.pagination(result.documents, result.pagination, "PDF documents retrieved");
}));
router.get("/stats", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const stats = await pdf_service_1.PdfDocumentService.getDocumentStats();
    return response_helper_1.ResponseHelper.success(stats, "PDF statistics retrieved");
}));
router.post("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, pdf_validation_1.createPdfDocumentSchema);
    const document = await pdf_service_1.PdfDocumentService.createDocument(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(document, "PDF document created");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const items = await (0, validation_1.validateBody)(req, pdf_validation_1.reorderPdfDocumentsSchema);
    await pdf_service_1.PdfDocumentService.reorderDocuments(items, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "PDF documents reordered");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const document = await pdf_service_1.PdfDocumentService.getDocumentById(req.params.id);
    return response_helper_1.ResponseHelper.success(document, "PDF document retrieved");
}));
router.put("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, pdf_validation_1.updatePdfDocumentSchema);
    const document = await pdf_service_1.PdfDocumentService.updateDocument(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(document, "PDF document updated");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, pdf_validation_1.updatePdfStatusSchema);
    const document = await pdf_service_1.PdfDocumentService.updateDocumentStatus(req.params.id, body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(document, "PDF document status updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await pdf_service_1.PdfDocumentService.deleteDocument(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("PDF document deleted");
}));
//# sourceMappingURL=pdf.routes.js.map