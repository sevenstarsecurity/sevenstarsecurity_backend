import { DashboardData, DashboardOverview, DashboardCharts, DashboardRecentActivity, DashboardSystemHealth, DashboardStorage } from "../types/dashboard.types";
export declare class DashboardService {
    static getFullDashboard(): Promise<DashboardData>;
    static getOverview(): Promise<DashboardOverview>;
    static getCharts(): Promise<DashboardCharts>;
    static getRecentActivity(): Promise<DashboardRecentActivity>;
    static getSystemHealth(): Promise<DashboardSystemHealth>;
    static getStorage(): Promise<DashboardStorage>;
    static invalidateCache(): Promise<void>;
    private static _buildOverview;
    private static _buildCharts;
    private static _buildRecentActivity;
    private static _buildSystemHealth;
    private static _buildQuickActions;
    private static _buildStorage;
    private static _fetchCloudinaryUsage;
    private static _formatUptime;
    private static _formatBytes;
}
//# sourceMappingURL=dashboard.service.d.ts.map