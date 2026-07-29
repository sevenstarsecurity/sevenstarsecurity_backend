import { Request } from "express";
export interface RateLimitConfig {
    windowMs: number;
    maxRequests: number;
    blockDurationMs?: number;
}
declare class MemoryRateLimiter {
    private store;
    check(key: string, config: RateLimitConfig): {
        allowed: boolean;
        remaining: number;
        resetTime: number;
    };
}
export declare const rateLimiterStore: MemoryRateLimiter;
export declare const RATE_LIMIT_PRESETS: {
    login: {
        windowMs: number;
        maxRequests: number;
        blockDurationMs: number;
    };
    contact: {
        windowMs: number;
        maxRequests: number;
    };
    newsletter: {
        windowMs: number;
        maxRequests: number;
    };
    uploads: {
        windowMs: number;
        maxRequests: number;
    };
    default: {
        windowMs: number;
        maxRequests: number;
    };
};
export declare function enforceRateLimit(req: Request, identifier: string, config?: RateLimitConfig): {
    allowed: boolean;
    remaining: number;
    resetTime: number;
};
export {};
//# sourceMappingURL=index.d.ts.map