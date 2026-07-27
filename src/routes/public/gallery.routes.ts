import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { GalleryImageService } from "@/services/gallery-image.service";
import { GalleryVideoService } from "@/services/gallery-video.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const images = await GalleryImageService.getActiveImages();
  return ResponseHelper.success(images, "Gallery images retrieved");
}));

router.get("/videos", asyncHandler(async (_req) => {
  const videos = await GalleryVideoService.getActiveVideos();
  return ResponseHelper.success(videos, "Gallery videos retrieved");
}));

export { router };
