import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../helpers/response.helper";
export declare function errorHandler(error: unknown): ApiResponse;
export declare function expressErrorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void;
//# sourceMappingURL=error-handler.helper.d.ts.map