"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const monitoring_1 = require("../lib/monitoring");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req, res) => {
    res.set("Content-Type", "text/plain");
    res.send((0, monitoring_1.getPrometheusMetrics)());
}));
//# sourceMappingURL=metrics.routes.js.map