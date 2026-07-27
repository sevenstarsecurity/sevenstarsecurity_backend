import { AppError } from "@/utils/errors";
import { ResponseHelper } from "@/helpers/response.helper";
import { logger } from "@/lib/logger";
import { ZodError } from "zod";
import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "@/helpers/response.helper";

export function errorHandler(error: unknown): ApiResponse {
  if (error instanceof AppError) {
    logger.warn(`AppError [${error.statusCode}]: ${error.message}`, error.errors);
    return ResponseHelper.error(error.message, error.statusCode, error.errors);
  }

  if (error instanceof ZodError) {
    logger.warn("Zod ValidationError:", error.issues);
    return ResponseHelper.error("Validation failed", 422, error.flatten().fieldErrors);
  }

  if (error instanceof Error) {
    logger.error(`Unhandled Error: ${error.message}`, { stack: error.stack });
    return ResponseHelper.error(
      process.env.NODE_ENV === "development" ? error.message : "Internal server error",
      500
    );
  }

  logger.error("Unknown server error encountered", error);
  return ResponseHelper.error("Internal server error", 500);
}

export function expressErrorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const response = errorHandler(err);
  res.status(response.statusCode).json(response);
}
