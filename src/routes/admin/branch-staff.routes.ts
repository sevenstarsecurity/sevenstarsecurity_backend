import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BranchStaffService } from "@/services/branch-staff.service";
import { validateBody, validateQuery } from "@/validation";
import {
  createBranchStaffSchema,
  updateBranchStaffSchema,
  branchStaffStatusSchema,
  reorderBranchStaffSchema,
  branchStaffQuerySchema,
} from "@/validations/branch-staff.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, branchStaffQuerySchema);
  const result = await BranchStaffService.getAdminBranchStaff(q);
  return ResponseHelper.pagination(result.branchStaff, result.pagination, "Branch staff retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createBranchStaffSchema);
  const branchStaff = await BranchStaffService.createBranchStaff(body, (req as any).user.sub, req);
  return ResponseHelper.created(branchStaff, "Branch staff created");
}));

router.put("/reorder", asyncHandler(async (req) => {
  const body = await validateBody(req, reorderBranchStaffSchema);
  await BranchStaffService.reorderBranchStaff(body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Branch staff reordered");
}));

router.get("/:id", asyncHandler(async (req) => {
  const branchStaff = await BranchStaffService.getBranchStaffById(req.params.id);
  return ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateBranchStaffSchema);
  const branchStaff = await BranchStaffService.updateBranchStaff(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(branchStaff, "Branch staff updated");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const body = await validateBody(req, branchStaffStatusSchema);
  const branchStaff = await BranchStaffService.updateBranchStaffStatus(req.params.id, body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(branchStaff, "Branch staff status updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await BranchStaffService.deleteBranchStaff(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Branch staff deleted");
}));

export { router };