"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const backup_service_1 = require("../../services/backup.service");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const limit = Number(req.query.limit) || undefined;
    const result = await backup_service_1.BackupService.getBackupHistory(limit);
    const total = result.total;
    const pageSize = limit ?? 10;
    const totalPages = Math.ceil(total / pageSize);
    return response_helper_1.ResponseHelper.pagination(result.jobs, { page: 1, limit: pageSize, total, totalPages, hasNextPage: false, hasPrevPage: false }, "Backup logs retrieved");
}));
router.post("/manual", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const result = await backup_service_1.BackupService.triggerManualBackup(req.user.sub, req);
    return response_helper_1.ResponseHelper.created(result, "Manual backup completed");
}));
router.post("/schedule", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const config = await backup_service_1.BackupService.createOrUpdateSchedule(req.body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(config, "Backup schedule updated");
}));
router.get("/schedule", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const schedule = await backup_service_1.BackupService.getSchedule();
    return response_helper_1.ResponseHelper.success(schedule, "Schedule retrieved");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const log = await backup_service_1.BackupService.getBackupJob(req.params.id);
    return response_helper_1.ResponseHelper.success(log, "Backup log retrieved");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const log = await backup_service_1.BackupService.updateScheduleStatus(req.body.status, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(log, "Backup status updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await backup_service_1.BackupService.deleteBackupJob(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Backup log deleted");
}));
//# sourceMappingURL=backup.routes.js.map