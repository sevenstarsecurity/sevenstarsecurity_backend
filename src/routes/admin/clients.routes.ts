import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { upload, coerceFormData } from "@/middleware/upload";
import { ClientService } from "@/services/client.service";
import { UploadService } from "@/services/upload.service";
import { validateBody, validateQuery } from "@/validation";
import { createClientSchema, updateClientSchema, clientQuerySchema } from "@/validations/client.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, clientQuerySchema);
  const result = await ClientService.getAdminClients(q);
  return ResponseHelper.pagination(result.clients, result.pagination, "Clients retrieved");
}));

router.post("/", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "clients", (req as any).user.sub, req);
    req.body.logoUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createClientSchema);
  const client = await ClientService.createClient(body, (req as any).user.sub, req);
  return ResponseHelper.created(client, "Client created");
}));

router.get("/:id", asyncHandler(async (req) => {
  const client = await ClientService.getClientById(req.params.id);
  return ResponseHelper.success(client, "Client retrieved");
}));

router.put("/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "clients", (req as any).user.sub, req);
    req.body.logoUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateClientSchema);
  const client = await ClientService.updateClient(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(client, "Client updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await ClientService.deleteClient(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Client deleted");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const client = await ClientService.updateClientStatus(req.params.id, req.body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(client, "Client status updated");
}));

router.put("/reorder", asyncHandler(async (req) => {
  await ClientService.reorderClients(req.body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Clients reordered");
}));

export { router };
