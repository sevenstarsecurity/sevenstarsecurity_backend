import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { DashboardService } from "@/services/dashboard.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (_req) => {
  const data = await DashboardService.getFullDashboard();
  return ResponseHelper.success(data, "Dashboard retrieved");
}));

router.get("/overview", asyncHandler(async (_req) => {
  const data = await DashboardService.getOverview();
  return ResponseHelper.success(data, "Overview retrieved");
}));

router.get("/charts", asyncHandler(async (_req) => {
  const data = await DashboardService.getCharts();
  return ResponseHelper.success(data, "Chart data retrieved");
}));

router.get("/recent-activity", asyncHandler(async (_req) => {
  const data = await DashboardService.getRecentActivity();
  return ResponseHelper.success(data, "Recent activity retrieved");
}));

router.get("/system", asyncHandler(async (_req) => {
  const data = await DashboardService.getSystemHealth();
  return ResponseHelper.success(data, "System health retrieved");
}));

router.get("/storage", asyncHandler(async (_req) => {
  const data = await DashboardService.getStorage();
  return ResponseHelper.success(data, "Storage metrics retrieved");
}));

export { router };
