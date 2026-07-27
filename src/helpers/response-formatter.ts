import { ResponseHelper } from "@/helpers/response.helper";

export function formatSuccessResponse<T>(data: T, message = "Operation successful", statusCode = 200) {
  return ResponseHelper.success(data, message, statusCode);
}

export function formatErrorResponse(message = "An error occurred", statusCode = 500, errors: any[] = []) {
  return ResponseHelper.error(message, statusCode, errors);
}

export function formatValidationErrorResponse(errors: any[] = [], message = "Validation Failed") {
  return ResponseHelper.error(message, 422, errors);
}
