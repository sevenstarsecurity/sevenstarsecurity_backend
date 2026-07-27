import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SocialService } from "@/services/social.service";
import { validateBody } from "@/validation";
import { createSocialLinkSchema, updateSocialLinkSchema } from "@/validations/social.validation";
import { SocialLinkQueryInput } from "@/types/social.types";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const result = await SocialService.getAdminLinks(req.query as unknown as SocialLinkQueryInput);
  return ResponseHelper.pagination(result.links, result.pagination, "Links retrieved");
}));

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createSocialLinkSchema);
  const link = await SocialService.createLink(body, (req as any).user.sub, req);
  return ResponseHelper.created(link, "Link created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const link = await SocialService.getLinkById(req.params.id);
  return ResponseHelper.success(link, "Link retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const body = await validateBody(req, updateSocialLinkSchema);
  const link = await SocialService.updateLink(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(link, "Link updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await SocialService.deleteLink(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Link deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const link = await SocialService.updateLinkStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(link, "Link status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await SocialService.reorderLinks(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Links reordered");
}));

export { router };
