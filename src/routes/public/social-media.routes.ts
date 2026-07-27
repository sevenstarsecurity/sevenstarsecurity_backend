import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { SocialService } from "@/services/social.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const links = await SocialService.getActiveLinks();
  return ResponseHelper.success(links, "Social media links retrieved");
}));

export { router };
