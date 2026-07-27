import { DashboardRepository } from "@/repositories/dashboard.repository";
import { dashboardCache, CACHE_KEYS, DASHBOARD_CACHE_TTL } from "@/lib/dashboard-cache";
import cloudinary from "@/lib/cloudinary";
import { env } from "@/config/env";
import {
  DashboardData,
  DashboardOverview,
  DashboardCharts,
  DashboardRecentActivity,
  DashboardSystemHealth,
  DashboardQuickActions,
  DashboardStorage,
  ServiceStatus,
} from "@/types/dashboard.types";

// ─────────────────────────────────────────────────────────────────────────────
// DashboardService — combines aggregates, health probes, caching, and
// formatting. Repository has NO business logic; all composition is here.
// ─────────────────────────────────────────────────────────────────────────────

export class DashboardService {
  // ── Full Dashboard (single request) ───────────────────────────────────────

  public static async getFullDashboard(): Promise<DashboardData> {
    const cached = await dashboardCache.get<DashboardData>(CACHE_KEYS.FULL_DASHBOARD);
    if (cached) return { ...cached, cached: true };

    // Run all sections in parallel — each section internally uses Promise.all
    const [overview, charts, recentActivity, systemHealth, quickActions, storage] =
      await Promise.all([
        DashboardService._buildOverview(),
        DashboardService._buildCharts(),
        DashboardService._buildRecentActivity(),
        DashboardService._buildSystemHealth(),
        DashboardService._buildQuickActions(),
        DashboardService._buildStorage(),
      ]);

    const payload: DashboardData = {
      overview,
      charts,
      recentActivity,
      systemHealth,
      quickActions,
      storage,
      generatedAt: new Date().toISOString(),
      cached: false,
    };

    await dashboardCache.set(CACHE_KEYS.FULL_DASHBOARD, payload, DASHBOARD_CACHE_TTL);

    return payload;
  }

  // ── Individual Section Methods (used by sub-routes) ───────────────────────

  public static async getOverview(): Promise<DashboardOverview> {
    const cached = await dashboardCache.get<DashboardOverview>(CACHE_KEYS.OVERVIEW);
    if (cached) return cached;

    const data = await DashboardService._buildOverview();
    await dashboardCache.set(CACHE_KEYS.OVERVIEW, data, DASHBOARD_CACHE_TTL);
    return data;
  }

  public static async getCharts(): Promise<DashboardCharts> {
    const cached = await dashboardCache.get<DashboardCharts>(CACHE_KEYS.CHARTS);
    if (cached) return cached;

    const data = await DashboardService._buildCharts();
    await dashboardCache.set(CACHE_KEYS.CHARTS, data, DASHBOARD_CACHE_TTL);
    return data;
  }

  public static async getRecentActivity(): Promise<DashboardRecentActivity> {
    // Activity is NOT cached — it must always be fresh
    return DashboardService._buildRecentActivity();
  }

  public static async getSystemHealth(): Promise<DashboardSystemHealth> {
    // Health probes are NOT cached — they must always reflect real state
    return DashboardService._buildSystemHealth();
  }

  public static async getStorage(): Promise<DashboardStorage> {
    const cached = await dashboardCache.get<DashboardStorage>(CACHE_KEYS.STORAGE);
    if (cached) return cached;

    const data = await DashboardService._buildStorage();
    await dashboardCache.set(CACHE_KEYS.STORAGE, data, DASHBOARD_CACHE_TTL);
    return data;
  }

  // ── Cache Invalidation (call this after any write operation) ──────────────

  public static async invalidateCache(): Promise<void> {
    await dashboardCache.flush();
  }

  // ── Private Builders ──────────────────────────────────────────────────────

  private static async _buildOverview(): Promise<DashboardOverview> {
    return DashboardRepository.getOverview();
  }

  private static async _buildCharts(): Promise<DashboardCharts> {
    return DashboardRepository.getCharts();
  }

  private static async _buildRecentActivity(): Promise<DashboardRecentActivity> {
    return DashboardRepository.getRecentActivity();
  }

  private static async _buildSystemHealth(): Promise<DashboardSystemHealth> {
    const [dbLatency] = await Promise.all([
      DashboardRepository.probeDatabaseLatency(),
    ]);

    // ── Database status ──
    let dbStatus: ServiceStatus = "down";
    if (dbLatency !== null) {
      dbStatus = dbLatency < 500 ? "operational" : "degraded";
    }

    // ── Cloudinary status (config-level check, no network call) ──
    // We don't ping Cloudinary on every dashboard load to avoid latency.
    // A network ping can be added here when a dedicated health endpoint is needed.
    const cloudinaryStatus: ServiceStatus =
      env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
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
        cloudName: env.CLOUDINARY_CLOUD_NAME,
      },
      server: {
        uptimeSeconds,
        uptimeFormatted: DashboardService._formatUptime(uptimeSeconds),
        nodeVersion: process.version,
        environment: env.NODE_ENV,
      },
      application: {
        version: "0.1.0",
        name: "Seven Star Security Backend",
      },
    };
  }

  private static async _buildQuickActions(): Promise<DashboardQuickActions> {
    return DashboardRepository.getQuickActions();
  }

  private static async _buildStorage(): Promise<DashboardStorage> {
    const [totalImages, cloudinaryUsage] = await Promise.all([
      DashboardRepository.getStorageImageCount(),
      DashboardService._fetchCloudinaryUsage(),
    ]);

    return {
      cloudinary: {
        totalImages,
        usedBytes: cloudinaryUsage?.usedBytes ?? null,
        usedFormatted: cloudinaryUsage?.usedFormatted ?? null,
        cloudName: env.CLOUDINARY_CLOUD_NAME,
      },
    };
  }

  // ── Cloudinary Usage (graceful fallback on API error) ─────────────────────

  private static async _fetchCloudinaryUsage(): Promise<{
    usedBytes: number;
    usedFormatted: string;
  } | null> {
    try {
      // Cloudinary usage API — returns storage in bytes
      const result = await cloudinary.api.usage();
      const usedBytes: number = result?.storage?.used_bytes ?? 0;
      return {
        usedBytes,
        usedFormatted: DashboardService._formatBytes(usedBytes),
      };
    } catch {
      // Gracefully degrade — Cloudinary usage is supplemental, not critical
      return null;
    }
  }

  // ── Formatting Utilities ──────────────────────────────────────────────────

  private static _formatUptime(seconds: number): string {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    const parts: string[] = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);

    return parts.join(" ");
  }

  private static _formatBytes(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  }
}
