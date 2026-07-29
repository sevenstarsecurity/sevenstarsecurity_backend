"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const upload_1 = require("../../middleware/upload");
const leadership_service_1 = require("../../services/leadership.service");
const upload_service_1 = require("../../services/upload.service");
const validation_1 = require("../../validation");
const leadership_validation_1 = require("../../validations/leadership.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, leadership_validation_1.leaderQuerySchema);
    const result = await leadership_service_1.LeadershipService.getExecutives(q);
    return response_helper_1.ResponseHelper.pagination(result.members, result.pagination, "Executives retrieved");
}));
router.post("/", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "executive", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, leadership_validation_1.createLeaderSchema);
    const exec = await leadership_service_1.LeadershipService.createExecutive(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(exec, "Executive created");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const exec = await leadership_service_1.LeadershipService.getMemberById(req.params.id);
    return response_helper_1.ResponseHelper.success(exec, "Executive retrieved");
}));
router.put("/:id", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "executive", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, leadership_validation_1.updateLeaderSchema);
    const exec = await leadership_service_1.LeadershipService.updateExecutive(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(exec, "Executive updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await leadership_service_1.LeadershipService.deleteExecutive(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Executive deleted");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const exec = await leadership_service_1.LeadershipService.updateMemberStatus(req.params.id, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(exec, "Executive status updated");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await leadership_service_1.LeadershipService.reorderExecutives(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Executives reordered");
}));
//# sourceMappingURL=executive.routes.js.map