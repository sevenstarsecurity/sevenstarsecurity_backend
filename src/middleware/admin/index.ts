import { Response, NextFunction } from "express";
import { JwtTokenPayload } from "@/jwt";
import { AuthorizationError, ForbiddenError } from "@/errors";
import { AuthenticatedRequest } from "@/middleware/auth";

export function authorizeRole(user: JwtTokenPayload, allowedRoles: string[]): void {
  if (!user || !user.role) {
    throw new AuthorizationError("User role is missing");
  }

  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError(`Forbidden. Requires one of roles: ${allowedRoles.join(", ")}`);
  }
}

export function authorizeAdmin(user: JwtTokenPayload): void {
  authorizeRole(user, ["ADMIN", "SUPER_ADMIN"]);
}

export function expressAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  try {
    authorizeAdmin(req.user!);
    next();
  } catch (error) {
    next(error);
  }
}
