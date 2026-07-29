"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const maintenance_service_1 = require("../../services/maintenance.service");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/info", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const info = {
        uptime: process.uptime(),
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsage: process.memoryUsage(),
    };
    return response_helper_1.ResponseHelper.success(info, "System info retrieved");
}));
router.get("/maintenance", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const status = await maintenance_service_1.MaintenanceService.getMaintenanceStatus();
    return response_helper_1.ResponseHelper.success(status, "Maintenance status retrieved");
}));
router.patch("/maintenance", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await maintenance_service_1.MaintenanceService.updateMaintenance(req.body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(result, "Maintenance mode updated");
}));
router.get("/features", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const features = await maintenance_service_1.MaintenanceService.getFeatureFlags();
    return response_helper_1.ResponseHelper.success(features, "Feature flags retrieved");
}));
router.patch("/features", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await maintenance_service_1.MaintenanceService.updateFeatureFlags(req.body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(result, "Feature flags updated");
}));
//# sourceMappingURL=system.routes.js.map