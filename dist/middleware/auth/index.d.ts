import { Request, Response, NextFunction } from "express";
import { JwtTokenPayload } from "../../jwt";
export interface AuthenticatedRequest extends Request {
    user?: JwtTokenPayload;
}
export declare function authenticateRequest(req: Request): JwtTokenPayload;
export declare function expressAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void;
//# sourceMappingURL=index.d.ts.map