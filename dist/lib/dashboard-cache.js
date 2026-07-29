"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DASHBOARD_CACHE_TTL = exports.CACHE_KEYS = exports.dashboardCache = void 0;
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
        this.store.set(key, {
            value,
            expiresAt: Date.now() + ttlSeconds * 1000,
        });
    }
    async del(key) {
        this.store.delete(key);
    }
    async flush() {
        this.store.clear();
    }
}
// ─────────────────────────────────────────────────────────────────────────────
// Singleton cache instance — shared across all requests in the same process.
// When REDIS_URL env var is available, swap MemoryCache → RedisCache here.
// ─────────────────────────────────────────────────────────────────────────────
exports.dashboardCache = new MemoryCache();
// ── Cache Key Registry ────────────────────────────────────────────────────────
exports.CACHE_KEYS = {
    FULL_DASHBOARD: "dashboard:full",
    OVERVIEW: "dashboard:overview",
    CHARTS: "dashboard:charts",
    RECENT_ACTIVITY: "dashboard:recent-activity",
    SYSTEM: "dashboard:system",
    STORAGE: "dashboard:storage",
    QUICK_ACTIONS: "dashboard:quick-actions",
};
/** Default TTL in seconds for dashboard cache entries */
exports.DASHBOARD_CACHE_TTL = 60;
//# sourceMappingURL=dashboard-cache.js.map