"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const upload_1 = require("../../middleware/upload");
const staff_service_1 = require("../../services/staff.service");
const upload_service_1 = require("../../services/upload.service");
const validation_1 = require("../../validation");
const staff_validation_1 = require("../../validations/staff.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, staff_validation_1.staffQuerySchema);
    const result = await staff_service_1.StaffService.getAdminStaff(q);
    return response_helper_1.ResponseHelper.pagination(result.staff, result.pagination, "Staff retrieved");
}));
router.post("/", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "staff", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.createStaffSchema);
    const staff = await staff_service_1.StaffService.createStaff(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(staff, "Staff created");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.reorderStaffSchema);
    await staff_service_1.StaffService.reorderStaff(body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Staff reordered");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const staff = await staff_service_1.StaffService.getStaffById(req.params.id);
    return response_helper_1.ResponseHelper.success(staff, "Staff retrieved");
}));
router.put("/:id", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "staff", req.user.sub, req);
        req.body.imageUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.updateStaffSchema);
    const staff = await staff_service_1.StaffService.updateStaff(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(staff, "Staff updated");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.staffStatusSchema);
    const staff = await staff_service_1.StaffService.updateStaffStatus(req.params.id, body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(staff, "Staff status updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await staff_service_1.StaffService.deleteStaff(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Staff deleted");
}));
//# sourceMappingURL=staff.routes.js.map