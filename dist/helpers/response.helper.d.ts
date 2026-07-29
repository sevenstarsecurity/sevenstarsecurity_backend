export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    meta?: PaginationMeta;
    errors?: any;
    statusCode: number;
}
export declare class ResponseHelper {
    static success<T>(data: T, message?: string, statusCode?: number): ApiResponse<T>;
    static created<T>(data: T, message?: string): ApiResponse<T>;
    static updated<T>(data: T, message?: string): ApiResponse<T>;
    static deleted(message?: string): ApiResponse;
    static error(message?: string, statusCode?: number, errors?: any): ApiResponse;
    static pagination<T>(data: T[], meta: PaginationMeta, message?: string, statusCode?: number): ApiResponse<T[]>;
}
//# sourceMappingURL=response.helper.d.ts.map