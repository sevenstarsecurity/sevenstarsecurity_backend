import { Request, Response, NextFunction } from "express";
import { JwtService, JwtTokenPayload } from "@/jwt";
import { AuthenticationError } from "@/errors";

export interface AuthenticatedRequest extends Request {
  user?: JwtTokenPayload;
}

export function authenticateRequest(req: Request): JwtTokenPayload {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AuthenticationError("Missing or invalid Authorization header");
  }

  const token = authHeader.split(" ")[1];
  return JwtService.verifyAccessToken(token);
}

export function expressAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  try {
    const user = authenticateRequest(req);
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
