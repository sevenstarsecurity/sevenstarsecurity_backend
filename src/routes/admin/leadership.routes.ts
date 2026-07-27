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
  const result = await LeadershipService.getAdminMembers("LEADER", q);
  return ResponseHelper.pagination(result.members, result.pagination, "Leadership retrieved");
}));

router.post("/", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "leaders", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createLeaderSchema);
  const member = await LeadershipService.createLeader({ ...body, type: "LEADER" }, (req as any).user.sub, req);
  return ResponseHelper.created(member, "Leader created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const member = await LeadershipService.getMemberById(req.params.id);
  return ResponseHelper.success(member, "Leader retrieved");
}));

router.put("/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "leaders", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateLeaderSchema);
  const member = await LeadershipService.updateLeader(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(member, "Leader updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await LeadershipService.deleteLeader(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Leader deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const member = await LeadershipService.updateMemberStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(member, "Leader status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await LeadershipService.reorderLeaders(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Leaders reordered");
}));

export { router };
