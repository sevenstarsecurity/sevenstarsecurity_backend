import { Request } from "express";
import { TooManyRequestsError } from "@/errors";

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  blockDurationMs?: number;
}

interface RateLimitRecord {
  count: number;
  resetTime: number;
  blockedUntil?: number;
}

class MemoryRateLimiter {
  private store = new Map<string, RateLimitRecord>();

  public check(key: string, config: RateLimitConfig): { allowed: boolean; remaining: number; resetTime: number } {
    const now = Date.now();
    const record = this.store.get(key);

    if (record?.blockedUntil && now < record.blockedUntil) {
      throw new TooManyRequestsError(`Rate limit exceeded. Blocked for another ${Math.ceil((record.blockedUntil - now) / 1000)}s.`);
    }

    if (!record || now > record.resetTime) {
      const newRecord: RateLimitRecord = {
        count: 1,
        resetTime: now + config.windowMs,
      };
      this.store.set(key, newRecord);
      return { allowed: true, remaining: config.maxRequests - 1, resetTime: newRecord.resetTime };
    }

    if (record.count >= config.maxRequests) {
      if (config.blockDurationMs) {
        record.blockedUntil = now + config.blockDurationMs;
      }
      this.store.set(key, record);
      throw new TooManyRequestsError("Too many requests. Limit exceeded.");
    }

    record.count += 1;
    this.store.set(key, record);
    return { allowed: true, remaining: config.maxRequests - record.count, resetTime: record.resetTime };
  }
}

export const rateLimiterStore = new MemoryRateLimiter();

export const RATE_LIMIT_PRESETS = {
  login: { windowMs: 15 * 60 * 1000, maxRequests: 5, blockDurationMs: 30 * 60 * 1000 },
  contact: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
  newsletter: { windowMs: 60 * 60 * 1000, maxRequests: 10 },
  uploads: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  default: { windowMs: 60 * 1000, maxRequests: 60 },
};

export function enforceRateLimit(req: Request, identifier: string, config: RateLimitConfig = RATE_LIMIT_PRESETS.default) {
  const forwardedFor = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
  const key = `${identifier}:${ip}`;
  try {
    return rateLimiterStore.check(key, config);
  } catch (error) {
    if (error instanceof TooManyRequestsError) {
      import("@/repositories/security.repository").then(({ SecurityRepository }) => {
        SecurityRepository.createSecurityEvent({
          type: "RATE_LIMIT_EXCEEDED",
          severity: "LOW",
          message: `Rate limit exceeded for ${identifier} from IP ${ip}`,
          metadata: { identifier, ip, route: req.path },
        }).catch(() => {});
      });
    }
    throw error;
  }
}
