import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BranchService } from "@/services/branch.service";
import { StaffService } from "@/services/staff.service";
import { validateBody, validateQuery } from "@/validation";
import { createBranchSchema, updateBranchSchema, branchQuerySchema } from "@/validations/branch.validation";
import { createStaffSchema, updateStaffSchema } from "@/validations/staff.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, branchQuerySchema);
  const result = await BranchService.getAdminBranches(q);
  return ResponseHelper.pagination(result.branches, result.pagination, "Branches retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createBranchSchema);
  const branch = await BranchService.createBranch(body, (req as any).user.sub, req);
  return ResponseHelper.created(branch, "Branch created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const branch = await BranchService.getBranchById(req.params.id);
  return ResponseHelper.success(branch, "Branch retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateBranchSchema);
  const branch = await BranchService.updateBranch(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(branch, "Branch updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await BranchService.deleteBranch(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Branch deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const branch = await BranchService.updateBranchStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(branch, "Branch status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await BranchService.reorderBranches(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Branches reordered");
}));

router.get("/:id/staff", asyncHandler(async (req) => {
  const staff = await StaffService.getStaffByBranchId(req.params.id);
  return ResponseHelper.success(staff, "Staff retrieved");
}));

router.post("/:id/staff", asyncHandler(async (req) => {
  const body = await validateBody(req, createStaffSchema);
  const staff = await StaffService.createStaff(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.created(staff, "Staff created");
}));

router.get("/:id/staff/:staffId", asyncHandler(async (req) => {
  const staff = await StaffService.getStaffById(req.params.id, req.params.staffId);
  return ResponseHelper.success(staff, "Staff retrieved");
}));

router.put("/:id/staff/:staffId", asyncHandler(async (req) => {
  const body = await validateBody(req, updateStaffSchema);
  const staff = await StaffService.updateStaff(req.params.id, req.params.staffId, body, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff updated");
}));

router.delete("/:id/staff/:staffId", asyncHandler(async (req) => {
  await StaffService.deleteStaff(req.params.id, req.params.staffId, (req as any).user.sub, req);
  return ResponseHelper.deleted("Staff deleted");
}));

router.patch("/:id/staff/:staffId/status", asyncHandler(async (req) => {
  const staff = await StaffService.updateStaffStatus(req.params.id, req.params.staffId, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff status updated");
}));

router.put("/:id/staff/reorder", asyncHandler(async (req) => {
  await StaffService.reorderStaff(req.params.id, req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Staff reordered");
}));

export { router };
