import { ICacheProvider } from "../types/dashboard.types";
export declare const dashboardCache: ICacheProvider;
export declare const CACHE_KEYS: {
    readonly FULL_DASHBOARD: "dashboard:full";
    readonly OVERVIEW: "dashboard:overview";
    readonly CHARTS: "dashboard:charts";
    readonly RECENT_ACTIVITY: "dashboard:recent-activity";
    readonly SYSTEM: "dashboard:system";
    readonly STORAGE: "dashboard:storage";
    readonly QUICK_ACTIONS: "dashboard:quick-actions";
};
/** Default TTL in seconds for dashboard cache entries */
export declare const DASHBOARD_CACHE_TTL = 60;
//# sourceMappingURL=dashboard-cache.d.ts.map