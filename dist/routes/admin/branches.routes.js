"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const branch_service_1 = require("../../services/branch.service");
const staff_service_1 = require("../../services/staff.service");
const validation_1 = require("../../validation");
const branch_validation_1 = require("../../validations/branch.validation");
const staff_validation_1 = require("../../validations/staff.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, branch_validation_1.branchQuerySchema);
    const result = await branch_service_1.BranchService.getAdminBranches(q);
    return response_helper_1.ResponseHelper.pagination(result.branches, result.pagination, "Branches retrieved");
}));
router.post("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_validation_1.createBranchSchema);
    const branch = await branch_service_1.BranchService.createBranch(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(branch, "Branch created");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const branch = await branch_service_1.BranchService.getBranchById(req.params.id);
    return response_helper_1.ResponseHelper.success(branch, "Branch retrieved");
}));
router.put("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, branch_validation_1.updateBranchSchema);
    const branch = await branch_service_1.BranchService.updateBranch(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(branch, "Branch updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await branch_service_1.BranchService.deleteBranch(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Branch deleted");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const branch = await branch_service_1.BranchService.updateBranchStatus(req.params.id, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(branch, "Branch status updated");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await branch_service_1.BranchService.reorderBranches(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Branches reordered");
}));
router.get("/:id/staff", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const staff = await staff_service_1.StaffService.getStaffByBranchId(req.params.id);
    return response_helper_1.ResponseHelper.success(staff, "Staff retrieved");
}));
router.post("/:id/staff", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.createStaffSchema);
    const staff = await staff_service_1.StaffService.createStaff(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(staff, "Staff created");
}));
router.get("/:id/staff/:staffId", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const staff = await staff_service_1.StaffService.getStaffById(req.params.id, req.params.staffId);
    return response_helper_1.ResponseHelper.success(staff, "Staff retrieved");
}));
router.put("/:id/staff/:staffId", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, staff_validation_1.updateStaffSchema);
    const staff = await staff_service_1.StaffService.updateStaff(req.params.id, req.params.staffId, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(staff, "Staff updated");
}));
router.delete("/:id/staff/:staffId", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await staff_service_1.StaffService.deleteStaff(req.params.id, req.params.staffId, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Staff deleted");
}));
router.patch("/:id/staff/:staffId/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const staff = await staff_service_1.StaffService.updateStaffStatus(req.params.id, req.params.staffId, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(staff, "Staff status updated");
}));
router.put("/:id/staff/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await staff_service_1.StaffService.reorderStaff(req.params.id, req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Staff reordered");
}));
//# sourceMappingURL=branches.routes.js.map