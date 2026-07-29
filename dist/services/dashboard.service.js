"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const dashboard_repository_1 = require("../repositories/dashboard.repository");
const dashboard_cache_1 = require("../lib/dashboard-cache");
const cloudinary_1 = __importDefault(require("../lib/cloudinary"));
const env_1 = require("../config/env");
// ─────────────────────────────────────────────────────────────────────────────
// DashboardService — combines aggregates, health probes, caching, and
// formatting. Repository has NO business logic; all composition is here.
// ─────────────────────────────────────────────────────────────────────────────
class DashboardService {
    // ── Full Dashboard (single request) ───────────────────────────────────────
    static async getFullDashboard() {
        const cached = await dashboard_cache_1.dashboardCache.get(dashboard_cache_1.CACHE_KEYS.FULL_DASHBOARD);
        if (cached)
            return { ...cached, cached: true };
        // Run all sections in parallel — each section internally uses Promise.all
        const [overview, charts, recentActivity, systemHealth, quickActions, storage] = await Promise.all([
            DashboardService._buildOverview(),
            DashboardService._buildCharts(),
            DashboardService._buildRecentActivity(),
            DashboardService._buildSystemHealth(),
            DashboardService._buildQuickActions(),
            DashboardService._buildStorage(),
        ]);
        const payload = {
            overview,
            charts,
            recentActivity,
            systemHealth,
            quickActions,
            storage,
            generatedAt: new Date().toISOString(),
            cached: false,
        };
        await dashboard_cache_1.dashboardCache.set(dashboard_cache_1.CACHE_KEYS.FULL_DASHBOARD, payload, dashboard_cache_1.DASHBOARD_CACHE_TTL);
        return payload;
    }
    // ── Individual Section Methods (used by sub-routes) ───────────────────────
    static async getOverview() {
        const cached = await dashboard_cache_1.dashboardCache.get(dashboard_cache_1.CACHE_KEYS.OVERVIEW);
        if (cached)
            return cached;
        const data = await DashboardService._buildOverview();
        await dashboard_cache_1.dashboardCache.set(dashboard_cache_1.CACHE_KEYS.OVERVIEW, data, dashboard_cache_1.DASHBOARD_CACHE_TTL);
        return data;
    }
    static async getCharts() {
        const cached = await dashboard_cache_1.dashboardCache.get(dashboard_cache_1.CACHE_KEYS.CHARTS);
        if (cached)
            return cached;
        const data = await DashboardService._buildCharts();
        await dashboard_cache_1.dashboardCache.set(dashboard_cache_1.CACHE_KEYS.CHARTS, data, dashboard_cache_1.DASHBOARD_CACHE_TTL);
        return data;
    }
    static async getRecentActivity() {
        // Activity is NOT cached — it must always be fresh
        return DashboardService._buildRecentActivity();
    }
    static async getSystemHealth() {
        // Health probes are NOT cached — they must always reflect real state
        return DashboardService._buildSystemHealth();
    }
    static async getStorage() {
        const cached = await dashboard_cache_1.dashboardCache.get(dashboard_cache_1.CACHE_KEYS.STORAGE);
        if (cached)
            return cached;
        const data = await DashboardService._buildStorage();
        await dashboard_cache_1.dashboardCache.set(dashboard_cache_1.CACHE_KEYS.STORAGE, data, dashboard_cache_1.DASHBOARD_CACHE_TTL);
        return data;
    }
    // ── Cache Invalidation (call this after any write operation) ──────────────
    static async invalidateCache() {
        await dashboard_cache_1.dashboardCache.flush();
    }
    // ── Private Builders ──────────────────────────────────────────────────────
    static async _buildOverview() {
        return dashboard_repository_1.DashboardRepository.getOverview();
    }
    static async _buildCharts() {
        return dashboard_repository_1.DashboardRepository.getCharts();
    }
    static async _buildRecentActivity() {
        return dashboard_repository_1.DashboardRepository.getRecentActivity();
    }
    static async _buildSystemHealth() {
        const [dbLatency] = await Promise.all([
            dashboard_repository_1.DashboardRepository.probeDatabaseLatency(),
        ]);
        // ── Database status ──
        let dbStatus = "down";
        if (dbLatency !== null) {
            dbStatus = dbLatency < 500 ? "operational" : "degraded";
        }
        // ── Cloudinary status (config-level check, no network call) ──
        // We don't ping Cloudinary on every dashboard load to avoid latency.
        // A network ping can be added here when a dedicated health endpoint is needed.
        const cloudinaryStatus = env_1.env.CLOUDINARY_CLOUD_NAME && env_1.env.CLOUDINARY_API_KEY && env_1.env.CLOUDINARY_API_SECRET
            ? "operational"
            : "down";
        // ── Server uptime ──
        const uptimeSeconds = Math.floor(process.uptime());
        return {
            database: {
                status: dbStatus,
                latencyMs: dbLatency,
            },
            cloudinary: {
                status: cloudinaryStatus,
                cloudName: env_1.env.CLOUDINARY_CLOUD_NAME,
            },
            server: {
                uptimeSeconds,
                uptimeFormatted: DashboardService._formatUptime(uptimeSeconds),
                nodeVersion: process.version,
                environment: env_1.env.NODE_ENV,
            },
            application: {
                version: "0.1.0",
                name: "Seven Star Security Backend",
            },
        };
    }
    static async _buildQuickActions() {
        return dashboard_repository_1.DashboardRepository.getQuickActions();
    }
    static async _buildStorage() {
        const [totalImages, cloudinaryUsage] = await Promise.all([
            dashboard_repository_1.DashboardRepository.getStorageImageCount(),
            DashboardService._fetchCloudinaryUsage(),
        ]);
        return {
            cloudinary: {
                totalImages,
                usedBytes: cloudinaryUsage?.usedBytes ?? null,
                usedFormatted: cloudinaryUsage?.usedFormatted ?? null,
                cloudName: env_1.env.CLOUDINARY_CLOUD_NAME,
            },
        };
    }
    // ── Cloudinary Usage (graceful fallback on API error) ─────────────────────
    static async _fetchCloudinaryUsage() {
        try {
            // Cloudinary usage API — returns storage in bytes
            const result = await cloudinary_1.default.api.usage();
            const usedBytes = result?.storage?.used_bytes ?? 0;
            return {
                usedBytes,
                usedFormatted: DashboardService._formatBytes(usedBytes),
            };
        }
        catch {
            // Gracefully degrade — Cloudinary usage is supplemental, not critical
            return null;
        }
    }
    // ── Formatting Utilities ──────────────────────────────────────────────────
    static _formatUptime(seconds) {
        const d = Math.floor(seconds / 86400);
        const h = Math.floor((seconds % 86400) / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        const parts = [];
        if (d > 0)
            parts.push(`${d}d`);
        if (h > 0)
            parts.push(`${h}h`);
        if (m > 0)
            parts.push(`${m}m`);
        parts.push(`${s}s`);
        return parts.join(" ");
    }
    static _formatBytes(bytes) {
        if (bytes === 0)
            return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    }
}
exports.DashboardService = DashboardService;
//# sourceMappingURL=dashboard.service.js.map