import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { BranchStaffService } from "@/services/branch-staff.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const branchStaff = await BranchStaffService.getActiveBranchStaff();
  return ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));

router.get("/:branchId", asyncHandler(async (req) => {
  const branchStaff = await BranchStaffService.getActiveStaffByBranch(req.params.branchId);
  return ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));

export { router };