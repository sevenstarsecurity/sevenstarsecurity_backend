import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { upload, coerceFormData } from "@/middleware/upload";
import { LeadershipService } from "@/services/leadership.service";
import { UploadService } from "@/services/upload.service";
import { validateBody, validateQuery } from "@/validation";
import { createLeaderSchema, updateLeaderSchema, leaderQuerySchema } from "@/validations/leadership.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, leaderQuerySchema);
  const result = await LeadershipService.getExecutives(q);
  return ResponseHelper.pagination(result.members, result.pagination, "Executives retrieved");
}));

router.post("/", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "executive", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createLeaderSchema);
  const exec = await LeadershipService.createExecutive(body, (req as any).user.sub, req);
  return ResponseHelper.created(exec, "Executive created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const exec = await LeadershipService.getMemberById(req.params.id);
  return ResponseHelper.success(exec, "Executive retrieved");
}));

router.put("/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "executive", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateLeaderSchema);
  const exec = await LeadershipService.updateExecutive(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(exec, "Executive updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await LeadershipService.deleteExecutive(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Executive deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const exec = await LeadershipService.updateMemberStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(exec, "Executive status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await LeadershipService.reorderExecutives(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Executives reordered");
}));

export { router };
