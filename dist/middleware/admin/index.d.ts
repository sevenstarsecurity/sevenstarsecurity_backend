import { Response, NextFunction } from "express";
import { JwtTokenPayload } from "../../jwt";
import { AuthenticatedRequest } from "../../middleware/auth";
export declare function authorizeRole(user: JwtTokenPayload, allowedRoles: string[]): void;
export declare function authorizeAdmin(user: JwtTokenPayload): void;
export declare function expressAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void;
//# sourceMappingURL=index.d.ts.map