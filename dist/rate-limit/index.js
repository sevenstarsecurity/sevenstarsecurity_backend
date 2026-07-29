"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RATE_LIMIT_PRESETS = exports.rateLimiterStore = void 0;
exports.enforceRateLimit = enforceRateLimit;
const errors_1 = require("../errors");
class MemoryRateLimiter {
    store = new Map();
    check(key, config) {
        const now = Date.now();
        const record = this.store.get(key);
        if (record?.blockedUntil && now < record.blockedUntil) {
            throw new errors_1.TooManyRequestsError(`Rate limit exceeded. Blocked for another ${Math.ceil((record.blockedUntil - now) / 1000)}s.`);
        }
        if (!record || now > record.resetTime) {
            const newRecord = {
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
            throw new errors_1.TooManyRequestsError("Too many requests. Limit exceeded.");
        }
        record.count += 1;
        this.store.set(key, record);
        return { allowed: true, remaining: config.maxRequests - record.count, resetTime: record.resetTime };
    }
}
exports.rateLimiterStore = new MemoryRateLimiter();
exports.RATE_LIMIT_PRESETS = {
    login: { windowMs: 15 * 60 * 1000, maxRequests: 5, blockDurationMs: 30 * 60 * 1000 },
    contact: { windowMs: 60 * 60 * 1000, maxRequests: 5 },
    newsletter: { windowMs: 60 * 60 * 1000, maxRequests: 10 },
    uploads: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
    default: { windowMs: 60 * 1000, maxRequests: 60 },
};
function enforceRateLimit(req, identifier, config = exports.RATE_LIMIT_PRESETS.default) {
    const forwardedFor = req.headers["x-forwarded-for"];
    const ip = (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
    const key = `${identifier}:${ip}`;
    try {
        return exports.rateLimiterStore.check(key, config);
    }
    catch (error) {
        if (error instanceof errors_1.TooManyRequestsError) {
            Promise.resolve().then(() => __importStar(require("../repositories/security.repository"))).then(({ SecurityRepository }) => {
                SecurityRepository.createSecurityEvent({
                    type: "RATE_LIMIT_EXCEEDED",
                    severity: "LOW",
                    message: `Rate limit exceeded for ${identifier} from IP ${ip}`,
                    metadata: { identifier, ip, route: req.path },
                }).catch(() => { });
            });
        }
        throw error;
    }
}
//# sourceMappingURL=index.js.map