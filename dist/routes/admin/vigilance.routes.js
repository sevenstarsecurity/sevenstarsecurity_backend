"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const upload_1 = require("../../middleware/upload");
const vigilance_service_1 = require("../../services/vigilance.service");
const upload_service_1 = require("../../services/upload.service");
const validation_1 = require("../../validation");
const vigilance_validation_1 = require("../../validations/vigilance.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, vigilance_validation_1.vigilanceQuerySchema);
    const result = await vigilance_service_1.VigilanceService.getAdminImages(q);
    return response_helper_1.ResponseHelper.pagination(result.images, result.pagination, "Vigilance images retrieved");
}));
router.post("/", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "vigilance", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, vigilance_validation_1.createVigilanceSchema);
    const image = await vigilance_service_1.VigilanceService.createImage(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(image, "Image created");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const image = await vigilance_service_1.VigilanceService.getImageById(req.params.id);
    return response_helper_1.ResponseHelper.success(image, "Image retrieved");
}));
router.put("/:id", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "vigilance", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, vigilance_validation_1.updateVigilanceSchema);
    const image = await vigilance_service_1.VigilanceService.updateImage(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(image, "Image updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await vigilance_service_1.VigilanceService.deleteImage(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Image deleted");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const image = await vigilance_service_1.VigilanceService.updateImageStatus(req.params.id, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(image, "Image status updated");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await vigilance_service_1.VigilanceService.reorderImages(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Images reordered");
}));
//# sourceMappingURL=vigilance.routes.js.map