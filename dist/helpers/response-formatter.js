"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatSuccessResponse = formatSuccessResponse;
exports.formatErrorResponse = formatErrorResponse;
exports.formatValidationErrorResponse = formatValidationErrorResponse;
const response_helper_1 = require("../helpers/response.helper");
function formatSuccessResponse(data, message = "Operation successful", statusCode = 200) {
    return response_helper_1.ResponseHelper.success(data, message, statusCode);
}
function formatErrorResponse(message = "An error occurred", statusCode = 500, errors = []) {
    return response_helper_1.ResponseHelper.error(message, statusCode, errors);
}
function formatValidationErrorResponse(errors = [], message = "Validation Failed") {
    return response_helper_1.ResponseHelper.error(message, 422, errors);
}
//# sourceMappingURL=response-formatter.js.map