import { Request } from "express";
import { env } from "@/config/env";

export function generateRequestId(): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 10);
  return `req_${timestamp}_${randomStr}`;
}

export function getClientIP(req: Request): string {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (forwardedFor) {
    return (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor).split(",")[0].trim();
  }
  const realIP = req.headers["x-real-ip"];
  if (realIP) {
    return Array.isArray(realIP) ? realIP[0] : realIP;
  }
  return req.ip || "127.0.0.1";
}

export function getUserAgent(req: Request): string {
  const ua = req.headers["user-agent"];
  return ua ? (Array.isArray(ua) ? ua[0] : ua) : "unknown";
}

export function isProduction(): boolean {
  return env.NODE_ENV === "production";
}

export function isDevelopment(): boolean {
  return env.NODE_ENV === "development";
}
