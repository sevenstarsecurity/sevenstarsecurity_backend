"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maintenanceGuard = maintenanceGuard;
const settings_repository_1 = require("../../repositories/settings.repository");
const ADMIN_PATH_PREFIX = "/api/admin/";
async function maintenanceGuard(req, _res, next) {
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
        const setting = await settings_repository_1.SettingsRepository.findByKey("maintenance_mode");
        maintenanceMode = setting?.value === "true";
    }
    catch {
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
//# sourceMappingURL=index.js.map