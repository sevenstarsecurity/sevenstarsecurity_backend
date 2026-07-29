import { Request } from "express";
import { ZodSchema } from "zod";
export declare function validateBody<T>(req: Request, schema: ZodSchema<T>): Promise<T>;
export declare function validateParams<T>(params: any, schema: ZodSchema<T>): Promise<T>;
export declare function validateQuery<T>(req: Request, schema: ZodSchema<T>): Promise<T>;
//# sourceMappingURL=index.d.ts.map