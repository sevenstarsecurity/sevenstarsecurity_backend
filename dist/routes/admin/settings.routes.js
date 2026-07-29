"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const settings_service_1 = require("../../services/settings.service");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const settings = await settings_service_1.SettingsService.getAllSettings();
    return response_helper_1.ResponseHelper.success(settings, "Settings retrieved");
}));
router.get("/:key", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const setting = await settings_service_1.SettingsService.getSetting(req.params.key);
    return response_helper_1.ResponseHelper.success(setting, "Setting retrieved");
}));
router.put("/:key", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const setting = await settings_service_1.SettingsService.updateSetting(req.params.key, req.body.value, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(setting, "Setting updated");
}));
//# sourceMappingURL=settings.routes.js.map