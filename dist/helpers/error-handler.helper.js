"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
exports.expressErrorHandler = expressErrorHandler;
const errors_1 = require("../utils/errors");
const response_helper_1 = require("../helpers/response.helper");
const logger_1 = require("../lib/logger");
const zod_1 = require("zod");
function errorHandler(error) {
    if (error instanceof errors_1.AppError) {
        logger_1.logger.warn(`AppError [${error.statusCode}]: ${error.message}`, error.errors);
        return response_helper_1.ResponseHelper.error(error.message, error.statusCode, error.errors);
    }
    if (error instanceof zod_1.ZodError) {
        logger_1.logger.warn("Zod ValidationError:", error.issues);
        return response_helper_1.ResponseHelper.error("Validation failed", 422, error.flatten().fieldErrors);
    }
    if (error instanceof Error) {
        logger_1.logger.error(`Unhandled Error: ${error.message}`, { stack: error.stack });
        return response_helper_1.ResponseHelper.error(process.env.NODE_ENV === "development" ? error.message : "Internal server error", 500);
    }
    logger_1.logger.error("Unknown server error encountered", error);
    return response_helper_1.ResponseHelper.error("Internal server error", 500);
}
function expressErrorHandler(err, _req, res, _next) {
    const response = errorHandler(err);
    res.status(response.statusCode).json(response);
}
//# sourceMappingURL=error-handler.helper.js.map