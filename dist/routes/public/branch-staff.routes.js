"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const branch_staff_service_1 = require("../../services/branch-staff.service");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const branchStaff = await branch_staff_service_1.BranchStaffService.getActiveBranchStaff();
    return response_helper_1.ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));
router.get("/:branchId", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const branchStaff = await branch_staff_service_1.BranchStaffService.getActiveStaffByBranch(req.params.branchId);
    return response_helper_1.ResponseHelper.success(branchStaff, "Branch staff retrieved");
}));
//# sourceMappingURL=branch-staff.routes.js.map