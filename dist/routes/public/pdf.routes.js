"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const pdf_service_1 = require("../../services/pdf.service");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const documents = await pdf_service_1.PdfDocumentService.getActiveDocuments();
    return response_helper_1.ResponseHelper.success(documents, "PDF documents retrieved");
}));
router.get("/:id/download", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const { document, downloadUrl } = await pdf_service_1.PdfDocumentService.getDownloadLink(req.params.id);
    return response_helper_1.ResponseHelper.success({
        id: document.id,
        title: document.title,
        fileUrl: document.fileUrl,
        downloadUrl,
    }, "PDF download link generated");
}));
//# sourceMappingURL=pdf.routes.js.map