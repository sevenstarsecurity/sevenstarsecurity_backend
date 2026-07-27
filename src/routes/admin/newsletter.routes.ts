import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { NewsletterService } from "@/services/newsletter.service";
import { validateQuery } from "@/validation";
import { newsletterQuerySchema } from "@/validations/newsletter.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, newsletterQuerySchema);
  const result = await NewsletterService.getAdminSubscribers(q);
  return ResponseHelper.pagination(result.subscribers, result.pagination, "Subscribers retrieved");
}));

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await NewsletterService.getStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/export", asyncHandler(async (req) => {
  const csv = await NewsletterService.exportSubscribers((req as any).user.sub, req);
  return { success: true, data: csv, statusCode: 200 };
}));

router.get("/:id", asyncHandler(async (req) => {
  const subscriber = await NewsletterService.getSubscriberById(req.params.id);
  return ResponseHelper.success(subscriber, "Subscriber retrieved");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await NewsletterService.deleteSubscriber(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Subscriber deleted");
}));

export { router };
