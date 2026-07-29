"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const branch_service_1 = require("../../services/branch.service");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const branches = await branch_service_1.BranchService.getActiveBranches();
    return response_helper_1.ResponseHelper.success(branches, "Branches retrieved");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const branch = await branch_service_1.BranchService.getActiveBranchById(req.params.id);
    return response_helper_1.ResponseHelper.success(branch, "Branch retrieved");
}));
//# sourceMappingURL=branches.routes.js.map