import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { PdfDocumentService } from "@/services/pdf.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const documents = await PdfDocumentService.getActiveDocuments();
  return ResponseHelper.success(documents, "PDF documents retrieved");
}));

router.get("/:id/download", asyncHandler(async (req) => {
  const { document, downloadUrl } = await PdfDocumentService.getDownloadLink(req.params.id);
  return ResponseHelper.success({
    id: document.id,
    title: document.title,
    fileUrl: document.fileUrl,
    downloadUrl,
  }, "PDF download link generated");
}));

export { router };