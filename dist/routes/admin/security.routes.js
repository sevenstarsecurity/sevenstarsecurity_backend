"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const security_service_1 = require("../../services/security.service");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/audit", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await security_service_1.SecurityService.queryAuditLogs(req.query);
    return response_helper_1.ResponseHelper.pagination(result.data, result.pagination, "Audit logs retrieved");
}));
router.get("/audit/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const log = await security_service_1.SecurityService.getAuditLogEntry(req.params.id);
    return response_helper_1.ResponseHelper.success(log, "Audit log retrieved");
}));
router.get("/logins", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await security_service_1.SecurityService.queryLoginHistory(req.query);
    return response_helper_1.ResponseHelper.pagination(result.data, result.pagination, "Login history retrieved");
}));
router.get("/events", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await security_service_1.SecurityService.querySecurityEvents(req.query);
    return response_helper_1.ResponseHelper.pagination(result.data, result.pagination, "Security events retrieved");
}));
router.patch("/events/:id/resolve", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const event = await security_service_1.SecurityService.resolveEvent(req.params.id, req.user.sub);
    return response_helper_1.ResponseHelper.updated(event, "Security event resolved");
}));
router.get("/health", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const checks = await security_service_1.SecurityService.runHealthChecks();
    return response_helper_1.ResponseHelper.success(checks, "Health checks completed");
}));
router.get("/dashboard", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await security_service_1.SecurityService.getDashboard();
    return response_helper_1.ResponseHelper.success(data, "Security dashboard retrieved");
}));
router.get("/rate-limit", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const data = await security_service_1.SecurityService.getRateLimitAnalytics();
    return response_helper_1.ResponseHelper.success(data, "Rate limit status retrieved");
}));
//# sourceMappingURL=security.routes.js.map