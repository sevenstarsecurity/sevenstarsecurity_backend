import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { DashboardService } from "@/services/dashboard.service";
import { MaintenanceService } from "@/services/maintenance.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/info", asyncHandler(async (_req) => {
  const info = {
    uptime: process.uptime(),
    nodeVersion: process.version,
    platform: process.platform,
    memoryUsage: process.memoryUsage(),
  };
  return ResponseHelper.success(info, "System info retrieved");
}));

router.get("/maintenance", asyncHandler(async (_req) => {
  const status = await MaintenanceService.getMaintenanceStatus();
  return ResponseHelper.success(status, "Maintenance status retrieved");
}));

router.patch("/maintenance", asyncHandler(async (req) => {
  const result = await MaintenanceService.updateMaintenance(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(result, "Maintenance mode updated");
}));

router.get("/features", asyncHandler(async (_req) => {
  const features = await MaintenanceService.getFeatureFlags();
  return ResponseHelper.success(features, "Feature flags retrieved");
}));

router.patch("/features", asyncHandler(async (req) => {
  const result = await MaintenanceService.updateFeatureFlags(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(result, "Feature flags updated");
}));

export { router };
