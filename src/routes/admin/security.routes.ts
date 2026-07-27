import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SecurityService } from "@/services/security.service";
import { AuditLogQuery, LoginHistoryQuery, SecurityEventQuery } from "@/types/security.types";


const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/audit", asyncHandler(async (req) => {
  const result = await SecurityService.queryAuditLogs(req.query as unknown as AuditLogQuery);
  return ResponseHelper.pagination(result.data, result.pagination, "Audit logs retrieved");
}));

router.get("/audit/:id", asyncHandler(async (req) => {
  const log = await SecurityService.getAuditLogEntry(req.params.id);
  return ResponseHelper.success(log, "Audit log retrieved");
}));

router.get("/logins", asyncHandler(async (req) => {
  const result = await SecurityService.queryLoginHistory(req.query as unknown as LoginHistoryQuery);
  return ResponseHelper.pagination(result.data, result.pagination, "Login history retrieved");
}));

router.get("/events", asyncHandler(async (req) => {
  const result = await SecurityService.querySecurityEvents(req.query as unknown as SecurityEventQuery);
  return ResponseHelper.pagination(result.data, result.pagination, "Security events retrieved");
}));

router.patch("/events/:id/resolve", asyncHandler(async (req) => {
  const event = await SecurityService.resolveEvent(req.params.id, (req as any).user.sub);
  return ResponseHelper.updated(event, "Security event resolved");
}));

router.get("/health", asyncHandler(async (_req) => {
  const checks = await SecurityService.runHealthChecks();
  return ResponseHelper.success(checks, "Health checks completed");
}));

router.get("/dashboard", asyncHandler(async (_req) => {
  const data = await SecurityService.getDashboard();
  return ResponseHelper.success(data, "Security dashboard retrieved");
}));

router.get("/rate-limit", asyncHandler(async (_req) => {
  const data = await SecurityService.getRateLimitAnalytics();
  return ResponseHelper.success(data, "Rate limit status retrieved");
}));

export { router };
