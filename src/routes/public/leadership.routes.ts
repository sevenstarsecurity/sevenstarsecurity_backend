import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { LeadershipService } from "@/services/leadership.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const leaders = await LeadershipService.getActiveMembers("LEADER");
  return ResponseHelper.success(leaders, "Leaders retrieved");
}));

export { router };
