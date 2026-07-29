"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CACHE_TTL = exports.CACHE_KEYS = exports.cacheProvider = void 0;
class MemoryCache {
    store = new Map();
    async get(key) {
        const entry = this.store.get(key);
        if (!entry)
            return null;
        if (Date.now() > entry.expiresAt) {
            this.store.delete(key);
            return null;
        }
        return entry.value;
    }
    async set(key, value, ttlSeconds) {
        this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
    }
    async del(key) {
        this.store.delete(key);
    }
    async flush() {
        this.store.clear();
    }
}
let RedisCacheProvider = null;
try {
    const IORedis = require("ioredis");
    RedisCacheProvider = class RedisCache {
        client;
        constructor(url) {
            this.client = new IORedis(url, {
                maxRetriesPerRequest: 3,
                retryStrategy: (times) => {
                    if (times > 3)
                        return null;
                    return Math.min(times * 200, 2000);
                },
                lazyConnect: true,
            });
        }
        async get(key) {
            try {
                const value = await this.client.get(key);
                return value ? JSON.parse(value) : null;
            }
            catch {
                return null;
            }
        }
        async set(key, value, ttlSeconds) {
            try {
                await this.client.setex(key, ttlSeconds, JSON.stringify(value));
            }
            catch {
            }
        }
        async del(key) {
            try {
                await this.client.del(key);
            }
            catch {
            }
        }
        async flush() {
            try {
                await this.client.flushdb();
            }
            catch {
            }
        }
    };
}
catch {
}
function createCacheProvider() {
    const redisUrl = process.env.REDIS_URL;
    if (redisUrl && RedisCacheProvider) {
        try {
            const instance = new RedisCacheProvider(redisUrl);
            if (instance) {
                console.log("[Cache] Redis connected, using Redis cache");
                return instance;
            }
        }
        catch {
            console.warn("[Cache] Redis unavailable, falling back to memory cache");
        }
    }
    console.log("[Cache] Using in-memory cache");
    return new MemoryCache();
}
exports.cacheProvider = createCacheProvider();
exports.CACHE_KEYS = {
    FULL_DASHBOARD: "dashboard:full",
    OVERVIEW: "dashboard:overview",
    CHARTS: "dashboard:charts",
    RECENT_ACTIVITY: "dashboard:recent-activity",
    SYSTEM: "dashboard:system",
    STORAGE: "dashboard:storage",
    QUICK_ACTIONS: "dashboard:quick-actions",
};
exports.CACHE_TTL = {
    DASHBOARD: 60,
    SETTINGS: 300,
    HEALTH: 30,
};
//# sourceMappingURL=redis-cache.js.map