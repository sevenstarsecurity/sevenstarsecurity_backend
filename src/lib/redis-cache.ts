import { ICacheProvider } from "@/types/dashboard.types";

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
    this.store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  public async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  public async flush(): Promise<void> {
    this.store.clear();
  }
}

let RedisCacheProvider: (new (url: string) => ICacheProvider) | null = null;

try {
  const IORedis = require("ioredis");
  RedisCacheProvider = class RedisCache implements ICacheProvider {
    private client: InstanceType<typeof IORedis>;

    constructor(url: string) {
      this.client = new IORedis(url, {
        maxRetriesPerRequest: 3,
        retryStrategy: (times: number) => {
          if (times > 3) return null;
          return Math.min(times * 200, 2000);
        },
        lazyConnect: true,
      });
    }

    async get<T>(key: string): Promise<T | null> {
      try {
        const value = await this.client.get(key);
        return value ? JSON.parse(value) : null;
      } catch {
        return null;
      }
    }

    async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
      try {
        await this.client.setex(key, ttlSeconds, JSON.stringify(value));
      } catch {
      }
    }

    async del(key: string): Promise<void> {
      try {
        await this.client.del(key);
      } catch {
      }
    }

    async flush(): Promise<void> {
      try {
        await this.client.flushdb();
      } catch {
      }
    }
  };
} catch {
}

function createCacheProvider(): ICacheProvider {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl && RedisCacheProvider) {
    try {
      const instance = new RedisCacheProvider(redisUrl);
      if (instance) {
        console.log("[Cache] Redis connected, using Redis cache");
        return instance;
      }
    } catch {
      console.warn("[Cache] Redis unavailable, falling back to memory cache");
    }
  }
  console.log("[Cache] Using in-memory cache");
  return new MemoryCache();
}

export const cacheProvider: ICacheProvider = createCacheProvider();

export const CACHE_KEYS = {
  FULL_DASHBOARD: "dashboard:full",
  OVERVIEW: "dashboard:overview",
  CHARTS: "dashboard:charts",
  RECENT_ACTIVITY: "dashboard:recent-activity",
  SYSTEM: "dashboard:system",
  STORAGE: "dashboard:storage",
  QUICK_ACTIONS: "dashboard:quick-actions",
} as const;

export const CACHE_TTL = {
  DASHBOARD: 60,
  SETTINGS: 300,
  HEALTH: 30,
} as const;
