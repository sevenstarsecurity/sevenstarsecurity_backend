import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BranchService } from "@/services/branch.service";
import { validateBody, validateQuery } from "@/validation";
import { createBranchSchema, updateBranchSchema, branchQuerySchema } from "@/validations/branch.validation";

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

export { router };
