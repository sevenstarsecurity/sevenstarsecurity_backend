"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const branch_staff_service_1 = require("../../services/branch-staff.service");
const validation_1 = require("../../validation");
const branch_staff_validation_1 = require("../../validations/branch-staff.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, branch_staff_validation_1.branchStaffQuerySchema);
    const result = await branch_staff_service_1.BranchStaffService.getAdminBranchStaff(q);
    return response_helper_1.ResponseHelper.pagination(result.branchStaff, result.pagination, "Branch staff retrieved");
}));
router.post("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_staff_validation_1.createBranchStaffSchema);
    const branchStaff = await branch_staff_service_1.BranchStaffService.createBranchStaff(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(branchStaff, "Branch staff created");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_staff_validation_1.reorderBranchStaffSchema);
    await branch_staff_service_1.BranchStaffService.reorderBranchStaff(body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Branch staff reordered");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const branchStaff = await branch_staff_service_1.BranchStaffService.getBranchStaffById(req.params.id);
    return response_helper_1.ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));
router.put("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_staff_validation_1.updateBranchStaffSchema);
    const branchStaff = await branch_staff_service_1.BranchStaffService.updateBranchStaff(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(branchStaff, "Branch staff updated");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_staff_validation_1.branchStaffStatusSchema);
    const branchStaff = await branch_staff_service_1.BranchStaffService.updateBranchStaffStatus(req.params.id, body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(branchStaff, "Branch staff status updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await branch_staff_service_1.BranchStaffService.deleteBranchStaff(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Branch staff deleted");
}));
//# sourceMappingURL=branch-staff.routes.js.map