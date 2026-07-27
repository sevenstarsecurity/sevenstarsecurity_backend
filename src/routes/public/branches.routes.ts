import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { BranchService } from "@/services/branch.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const branches = await BranchService.getActiveBranches();
  return ResponseHelper.success(branches, "Branches retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const branch = await BranchService.getActiveBranchById(req.params.id);
  return ResponseHelper.success(branch, "Branch retrieved");
}));

export { router };
