import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { BackupService } from "@/services/backup.service";


const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const limit = Number(req.query.limit) || undefined;
  const result = await BackupService.getBackupHistory(limit);
  const total = result.total;
  const pageSize = limit ?? 10;
  const totalPages = Math.ceil(total / pageSize);
  return ResponseHelper.pagination(result.jobs, { page: 1, limit: pageSize, total, totalPages, hasNextPage: false, hasPrevPage: false }, "Backup logs retrieved");
}));

router.post("/manual", asyncHandler(async (req) => {
  const result = await BackupService.triggerManualBackup((req as any).user.sub, req);
  return ResponseHelper.created(result, "Manual backup completed");
}));

router.post("/schedule", asyncHandler(async (req) => {
  const config = await BackupService.createOrUpdateSchedule(req.body, (req as any).user.sub, req);
  return ResponseHelper.updated(config, "Backup schedule updated");
}));

router.get("/schedule", asyncHandler(async (_req) => {
  const schedule = await BackupService.getSchedule();
  return ResponseHelper.success(schedule, "Schedule retrieved");
}));

router.get("/:id", asyncHandler(async (req) => {
  const log = await BackupService.getBackupJob(req.params.id);
  return ResponseHelper.success(log, "Backup log retrieved");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const log = await BackupService.updateScheduleStatus(req.body.status, (req as any).user.sub, req);
  return ResponseHelper.updated(log, "Backup status updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await BackupService.deleteBackupJob(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Backup log deleted");
}));

export { router };
