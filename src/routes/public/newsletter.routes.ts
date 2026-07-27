import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { NewsletterService } from "@/services/newsletter.service";
import { validateBody } from "@/validation";
import { subscribeNewsletterSchema } from "@/validations/newsletter.validation";

const router = Router();

router.post("/subscribe", asyncHandler(async (req) => {
  const body = await validateBody(req, subscribeNewsletterSchema);
  const subscriber = await NewsletterService.subscribe(body.email, undefined, req);
  return ResponseHelper.created(subscriber, "Subscribed");
}));

router.post("/unsubscribe", asyncHandler(async (req) => {
  const { token } = req.body;
  await NewsletterService.unsubscribeByToken(token, req);
  return ResponseHelper.deleted("Unsubscribed");
}));

router.get("/verify", asyncHandler(async (req) => {
  const token = req.query.token as string;
  await NewsletterService.verifyToken(token);
  return ResponseHelper.success(null, "Email verified");
}));

export { router };
