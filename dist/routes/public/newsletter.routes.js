"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const newsletter_service_1 = require("../../services/newsletter.service");
const validation_1 = require("../../validation");
const newsletter_validation_1 = require("../../validations/newsletter.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.post("/subscribe", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, newsletter_validation_1.subscribeNewsletterSchema);
    const subscriber = await newsletter_service_1.NewsletterService.subscribe(body.email, undefined, req);
    return response_helper_1.ResponseHelper.created(subscriber, "Subscribed");
}));
router.post("/unsubscribe", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const { token } = req.body;
    await newsletter_service_1.NewsletterService.unsubscribeByToken(token, req);
    return response_helper_1.ResponseHelper.deleted("Unsubscribed");
}));
router.get("/verify", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const token = req.query.token;
    await newsletter_service_1.NewsletterService.verifyToken(token);
    return response_helper_1.ResponseHelper.success(null, "Email verified");
}));
//# sourceMappingURL=newsletter.routes.js.map