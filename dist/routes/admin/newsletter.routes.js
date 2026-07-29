"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const newsletter_service_1 = require("../../services/newsletter.service");
const validation_1 = require("../../validation");
const newsletter_validation_1 = require("../../validations/newsletter.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, newsletter_validation_1.newsletterQuerySchema);
    const result = await newsletter_service_1.NewsletterService.getAdminSubscribers(q);
    return response_helper_1.ResponseHelper.pagination(result.subscribers, result.pagination, "Subscribers retrieved");
}));
router.get("/stats", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const stats = await newsletter_service_1.NewsletterService.getStats();
    return response_helper_1.ResponseHelper.success(stats, "Stats retrieved");
}));
router.get("/export", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const csv = await newsletter_service_1.NewsletterService.exportSubscribers(req.user.sub, req);
    return { success: true, data: csv, statusCode: 200 };
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const subscriber = await newsletter_service_1.NewsletterService.getSubscriberById(req.params.id);
    return response_helper_1.ResponseHelper.success(subscriber, "Subscriber retrieved");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await newsletter_service_1.NewsletterService.deleteSubscriber(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Subscriber deleted");
}));
//# sourceMappingURL=newsletter.routes.js.map