export declare function formatSuccessResponse<T>(data: T, message?: string, statusCode?: number): import("../helpers/response.helper").ApiResponse<T>;
export declare function formatErrorResponse(message?: string, statusCode?: number, errors?: any[]): import("../helpers/response.helper").ApiResponse<any>;
export declare function formatValidationErrorResponse(errors?: any[], message?: string): import("../helpers/response.helper").ApiResponse<any>;
//# sourceMappingURL=response-formatter.d.ts.map