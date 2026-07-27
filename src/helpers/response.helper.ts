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

export class ResponseHelper {
  static success<T>(data: T, message = "Operation successful", statusCode = 200): ApiResponse<T> {
    return { success: true, message, data, statusCode };
  }

  static created<T>(data: T, message = "Resource created successfully"): ApiResponse<T> {
    return this.success(data, message, 201);
  }

  static updated<T>(data: T, message = "Resource updated successfully"): ApiResponse<T> {
    return this.success(data, message, 200);
  }

  static deleted(message = "Resource deleted successfully"): ApiResponse {
    return { success: true, message, statusCode: 200 };
  }

  static error(message = "An error occurred", statusCode = 500, errors?: any): ApiResponse {
    return { success: false, message, errors, statusCode };
  }

  static pagination<T>(
    data: T[],
    meta: PaginationMeta,
    message = "Data retrieved successfully",
    statusCode = 200
  ): ApiResponse<T[]> {
    return { success: true, message, data, meta, statusCode };
  }
}
