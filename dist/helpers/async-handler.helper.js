"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = asyncHandler;
const logger_1 = require("../lib/logger");
function asyncHandler(handler) {
    return (req, res, next) => {
        const startTime = Date.now();
        handler(req, res, next)
            .then((result) => {
            const executionTime = `${Date.now() - startTime}ms`;
            const status = result?.statusCode || 200;
            logger_1.logger.request({
                timestamp: new Date().toISOString(),
                method: req.method,
                route: req.path,
                status,
                executionTime,
            });
            if (result && typeof result === "object" && "statusCode" in result) {
                res.status(result.statusCode).json(result);
            }
        })
            .catch(next);
    };
}
//# sourceMappingURL=async-handler.helper.js.map