import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { VigilanceService } from "@/services/vigilance.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const images = await VigilanceService.getActiveImages();
  return ResponseHelper.success(images, "Vigilance images retrieved");
}));

export { router };
