"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const dashboard_service_1 = require("../../services/dashboard.service");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getFullDashboard();
    return response_helper_1.ResponseHelper.success(data, "Dashboard retrieved");
}));
router.get("/overview", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getOverview();
    return response_helper_1.ResponseHelper.success(data, "Overview retrieved");
}));
router.get("/charts", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getCharts();
    return response_helper_1.ResponseHelper.success(data, "Chart data retrieved");
}));
router.get("/recent-activity", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getRecentActivity();
    return response_helper_1.ResponseHelper.success(data, "Recent activity retrieved");
}));
router.get("/system", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getSystemHealth();
    return response_helper_1.ResponseHelper.success(data, "System health retrieved");
}));
router.get("/storage", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await dashboard_service_1.DashboardService.getStorage();
    return response_helper_1.ResponseHelper.success(data, "Storage metrics retrieved");
}));
//# sourceMappingURL=dashboard.routes.js.map