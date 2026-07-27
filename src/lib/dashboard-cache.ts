import { ICacheProvider } from "@/types/dashboard.types";

// ─────────────────────────────────────────────────────────────────────────────
// MemoryCache — in-process TTL cache implementing ICacheProvider.
//
// Drop-in fallback when Redis is not configured. Replace with:
//   import { RedisCache } from "@/lib/redis-cache";
//   const cache = new RedisCache(process.env.REDIS_URL);
//
// Both implement the same ICacheProvider interface, so DashboardService
// doesn't need to change — just swap the provider below.
// ─────────────────────────────────────────────────────────────────────────────

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

class MemoryCache implements ICacheProvider {
  private store = new Map<string, CacheEntry<unknown>>();

  public async get<T>(key: string): Promise<T | null> {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  public async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  public async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  public async flush(): Promise<void> {
    this.store.clear();
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Singleton cache instance — shared across all requests in the same process.
// When REDIS_URL env var is available, swap MemoryCache → RedisCache here.
// ─────────────────────────────────────────────────────────────────────────────

export const dashboardCache: ICacheProvider = new MemoryCache();

// ── Cache Key Registry ────────────────────────────────────────────────────────

export const CACHE_KEYS = {
  FULL_DASHBOARD: "dashboard:full",
  OVERVIEW: "dashboard:overview",
  CHARTS: "dashboard:charts",
  RECENT_ACTIVITY: "dashboard:recent-activity",
  SYSTEM: "dashboard:system",
  STORAGE: "dashboard:storage",
  QUICK_ACTIONS: "dashboard:quick-actions",
} as const;

/** Default TTL in seconds for dashboard cache entries */
export const DASHBOARD_CACHE_TTL = 60;
