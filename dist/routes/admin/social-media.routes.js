"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const social_service_1 = require("../../services/social.service");
const validation_1 = require("../../validation");
const social_validation_1 = require("../../validations/social.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await social_service_1.SocialService.getAdminLinks(req.query);
    return response_helper_1.ResponseHelper.pagination(result.links, result.pagination, "Links retrieved");
}));
router.post("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, social_validation_1.createSocialLinkSchema);
    const link = await social_service_1.SocialService.createLink(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(link, "Link created");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const link = await social_service_1.SocialService.getLinkById(req.params.id);
    return response_helper_1.ResponseHelper.success(link, "Link retrieved");
}));
router.put("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, social_validation_1.updateSocialLinkSchema);
    const link = await social_service_1.SocialService.updateLink(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(link, "Link updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await social_service_1.SocialService.deleteLink(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Link deleted");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const link = await social_service_1.SocialService.updateLinkStatus(req.params.id, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(link, "Link status updated");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await social_service_1.SocialService.reorderLinks(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Links reordered");
}));
//# sourceMappingURL=social-media.routes.js.map