import { Request } from "express";
import { AuthenticationError } from "@/errors";

export function authorizeGuestRequest(req: Request): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    throw new AuthenticationError("User is already authenticated");
  }
}
