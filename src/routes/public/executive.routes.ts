import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { LeadershipService } from "@/services/leadership.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const executives = await LeadershipService.getExecutives({});
  return ResponseHelper.success(executives, "Executives retrieved");
}));

export { router };
