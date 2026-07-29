"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseHelper = void 0;
class ResponseHelper {
    static success(data, message = "Operation successful", statusCode = 200) {
        return { success: true, message, data, statusCode };
    }
    static created(data, message = "Resource created successfully") {
        return this.success(data, message, 201);
    }
    static updated(data, message = "Resource updated successfully") {
        return this.success(data, message, 200);
    }
    static deleted(message = "Resource deleted successfully") {
        return { success: true, message, statusCode: 200 };
    }
    static error(message = "An error occurred", statusCode = 500, errors) {
        return { success: false, message, errors, statusCode };
    }
    static pagination(data, meta, message = "Data retrieved successfully", statusCode = 200) {
        return { success: true, message, data, meta, statusCode };
    }
}
exports.ResponseHelper = ResponseHelper;
//# sourceMappingURL=response.helper.js.map