import { ICacheProvider } from "../types/dashboard.types";
export declare const cacheProvider: ICacheProvider;
export declare const CACHE_KEYS: {
    readonly FULL_DASHBOARD: "dashboard:full";
    readonly OVERVIEW: "dashboard:overview";
    readonly CHARTS: "dashboard:charts";
    readonly RECENT_ACTIVITY: "dashboard:recent-activity";
    readonly SYSTEM: "dashboard:system";
    readonly STORAGE: "dashboard:storage";
    readonly QUICK_ACTIONS: "dashboard:quick-actions";
};
export declare const CACHE_TTL: {
    readonly DASHBOARD: 60;
    readonly SETTINGS: 300;
    readonly HEALTH: 30;
};
//# sourceMappingURL=redis-cache.d.ts.map