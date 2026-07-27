import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { ClientService } from "@/services/client.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const clients = await ClientService.getActiveClients();
  return ResponseHelper.success(clients, "Clients retrieved");
}));

export { router };
