import { ZodSchema } from "zod";
import { ValidationError } from "@/utils/errors";

export async function validateRequest<T>(schema: ZodSchema<T>, data: unknown): Promise<T> {
  const result = await schema.safeParseAsync(data);
  if (!result.success) {
    throw new ValidationError("Validation error", result.error.flatten().fieldErrors);
  }
  return result.data;
}
