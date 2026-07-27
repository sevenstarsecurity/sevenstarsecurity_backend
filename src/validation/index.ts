import { Request } from "express";
import { ZodSchema } from "zod";
import { ValidationError } from "@/errors";

export async function validateBody<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  try {
    const body = req.body;
    if (body === undefined || body === null) {
      throw new ValidationError("Request body is required");
    }
    const result = await schema.safeParseAsync(body);
    if (!result.success) {
      throw new ValidationError("Validation Failed", result.error.flatten().fieldErrors);
    }
    return result.data;
  } catch (error) {
    if (error instanceof ValidationError) throw error;
    throw new ValidationError("Invalid request payload");
  }
}

export async function validateParams<T>(params: any, schema: ZodSchema<T>): Promise<T> {
  const result = await schema.safeParseAsync(params);
  if (!result.success) {
    throw new ValidationError("Validation Failed", result.error.flatten().fieldErrors);
  }
  return result.data;
}

export async function validateQuery<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  const result = await schema.safeParseAsync(req.query);
  if (!result.success) {
    throw new ValidationError("Validation Failed", result.error.flatten().fieldErrors);
  }
  return result.data;
}
