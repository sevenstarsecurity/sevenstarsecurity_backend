import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { upload, coerceFormData } from "@/middleware/upload";
import { VigilanceService } from "@/services/vigilance.service";
import { UploadService } from "@/services/upload.service";
import { validateBody, validateQuery } from "@/validation";
import { createVigilanceSchema, updateVigilanceSchema, vigilanceQuerySchema } from "@/validations/vigilance.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, vigilanceQuerySchema);
  const result = await VigilanceService.getAdminImages(q);
  return ResponseHelper.pagination(result.images, result.pagination, "Vigilance images retrieved");
}));

router.post("/", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "vigilance", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createVigilanceSchema);
  const image = await VigilanceService.createImage(body, (req as any).user.sub, req);
  return ResponseHelper.created(image, "Image created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const image = await VigilanceService.getImageById(req.params.id);
  return ResponseHelper.success(image, "Image retrieved");
}));

router.put("/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "vigilance", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateVigilanceSchema);
  const image = await VigilanceService.updateImage(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await VigilanceService.deleteImage(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Image deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const image = await VigilanceService.updateImageStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await VigilanceService.reorderImages(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Images reordered");
}));

export { router };
