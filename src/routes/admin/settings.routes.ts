import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { SettingsService } from "@/services/settings.service";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (_req) => {
  const settings = await SettingsService.getAllSettings();
  return ResponseHelper.success(settings, "Settings retrieved");
}));

router.get("/:key", asyncHandler(async (req) => {
  const setting = await SettingsService.getSetting(req.params.key);
  return ResponseHelper.success(setting, "Setting retrieved");
}));

router.put("/:key", asyncHandler(async (req) => {
  const setting = await SettingsService.updateSetting(req.params.key, req.body.value, (req as any).user.sub, req);
  return ResponseHelper.updated(setting, "Setting updated");
}));

export { router };
