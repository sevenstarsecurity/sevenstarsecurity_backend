import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { upload, coerceFormData } from "@/middleware/upload";
import { GalleryImageService } from "@/services/gallery-image.service";
import { GalleryVideoService } from "@/services/gallery-video.service";
import { UploadService } from "@/services/upload.service";
import { validateBody, validateQuery } from "@/validation";
import { createGalleryImageSchema, updateGalleryImageSchema, createGalleryVideoSchema, updateGalleryVideoSchema, galleryQuerySchema } from "@/validations/gallery.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await GalleryImageService.getGalleryStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/images", asyncHandler(async (req) => {
  const q = await validateQuery(req, galleryQuerySchema);
  const result = await GalleryImageService.getAdminImages(q);
  return ResponseHelper.pagination(result.images, result.pagination, "Images retrieved");
}));

router.post("/images", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "gallery", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createGalleryImageSchema);
  const image = await GalleryImageService.createImage(body, (req as any).user.sub, req);
  return ResponseHelper.created(image, "Image created");
}));

router.post("/images/bulk", asyncHandler(async (req) => {
  const images = await GalleryImageService.createBulkImages(req.body.images, (req as any).user.sub, req);
  return ResponseHelper.created(images, "Images created");
}));

router.post("/images/bulk-delete", asyncHandler(async (req) => {
  await GalleryImageService.deleteBulkImages(req.body.ids, (req as any).user.sub, req);
  return ResponseHelper.deleted("Images deleted");
}));

router.put("/images/reorder", asyncHandler(async (req) => {
  await GalleryImageService.reorderImages(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Images reordered");
}));

router.get("/images/stats", asyncHandler(async (_req) => {
  const stats = await GalleryImageService.getGalleryStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/images/:id", asyncHandler(async (req) => {
  const image = await GalleryImageService.getImageById(req.params.id);
  return ResponseHelper.success(image, "Image retrieved");
}));

router.put("/images/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "gallery", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateGalleryImageSchema);
  const image = await GalleryImageService.updateImage(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(image, "Image updated");
}));

router.delete("/images/:id", asyncHandler(async (req) => {
  await GalleryImageService.deleteImage(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Image deleted");
}));

router.get("/videos", asyncHandler(async (req) => {
  const q = await validateQuery(req, galleryQuerySchema);
  const result = await GalleryVideoService.getAdminVideos(q);
  return ResponseHelper.pagination(result.videos, result.pagination, "Videos retrieved");
}));

router.post("/videos", asyncHandler(async (req) => {
  const body = await validateBody(req, createGalleryVideoSchema);
  const video = await GalleryVideoService.createVideo(body, (req as any).user.sub, req);
  return ResponseHelper.created(video, "Video created");
}));

router.get("/videos/:id", asyncHandler(async (req) => {
  const video = await GalleryVideoService.getVideoById(req.params.id);
  return ResponseHelper.success(video, "Video retrieved");
}));

router.put("/videos/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateGalleryVideoSchema);
  const video = await GalleryVideoService.updateVideo(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(video, "Video updated");
}));

router.delete("/videos/:id", asyncHandler(async (req) => {
  await GalleryVideoService.deleteVideo(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Video deleted");
}));

export { router };
