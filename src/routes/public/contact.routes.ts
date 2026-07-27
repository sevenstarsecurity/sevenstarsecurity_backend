import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { ContactService } from "@/services/contact.service";
import { validateBody } from "@/validation";
import { createContactSchema } from "@/validations/contact.validation";

const router = Router();

router.post("/", asyncHandler(async (req) => {
  const body = await validateBody(req, createContactSchema);
  const contact = await ContactService.submitContact(body, req);
  return ResponseHelper.created(contact, "Contact submitted");
}));

export { router };
