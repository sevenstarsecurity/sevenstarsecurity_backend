import { Request, Response, NextFunction } from "express";
import { SettingsRepository } from "@/repositories/settings.repository";

const ADMIN_PATH_PREFIX = "/api/admin/";

export async function maintenanceGuard(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const pathname = req.path;

  if (!pathname.startsWith("/api/")) {
    next();
    return;
  }

  if (pathname.startsWith(ADMIN_PATH_PREFIX)) {
    next();
    return;
  }

  let maintenanceMode = false;
  try {
    const setting = await SettingsRepository.findByKey("maintenance_mode");
    maintenanceMode = setting?.value === "true";
  } catch {
    next();
    return;
  }

  if (!maintenanceMode) {
    next();
    return;
  }

  _res.status(503).json({
    success: false,
    message: "Service temporarily unavailable due to maintenance",
    statusCode: 503,
  });
}
