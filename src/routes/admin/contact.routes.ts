import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { ContactService } from "@/services/contact.service";
import { validateQuery } from "@/validation";
import { contactQuerySchema } from "@/validations/contact.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, contactQuerySchema);
  const result = await ContactService.getAdminContacts(q);
  return ResponseHelper.pagination(result.contacts, result.pagination, "Contacts retrieved");
}));

router.get("/stats", asyncHandler(async (_req) => {
  const stats = await ContactService.getStats();
  return ResponseHelper.success(stats, "Stats retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const contact = await ContactService.getContactById(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.success(contact, "Contact retrieved");
}));

router.put("/:id", asyncHandler(async (req) => {
  const contact = await ContactService.updateStatus(req.params.id, req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(contact, "Contact updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await ContactService.deleteContact(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Contact deleted");
}));

router.post("/bulk-status", asyncHandler(async (req) => {
  await ContactService.bulkUpdateStatus(req.body.ids, req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Contacts updated");
}));

export { router };
