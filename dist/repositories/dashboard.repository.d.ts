import { DashboardOverview, DashboardCharts, DashboardRecentActivity, DashboardQuickActions } from "../types/dashboard.types";
export declare class DashboardRepository {
    static getOverview(): Promise<DashboardOverview>;
    static getCharts(): Promise<DashboardCharts>;
    static getRecentActivity(): Promise<DashboardRecentActivity>;
    static getQuickActions(): Promise<DashboardQuickActions>;
    static getStorageImageCount(): Promise<number>;
    static probeDatabaseLatency(): Promise<number | null>;
    private static _startOfToday;
    private static _startOfWeek;
    /**
     * PostgreSQL-native DATE_TRUNC('month', ...) groupBy.
     * Returns rows as: { month: Date, count: BigInt }
     */
    private static _monthlyContacts;
    private static _monthlySubscribers;
    private static _monthlyGalleryUploads;
    private static _dailyActivity;
    /**
     * Ensures every month in the last N months appears in the chart output,
     * filling missing months with count = 0.
     */
    private static _fillMonthlyGaps;
    /**
     * Ensures every day in the last N days appears in the chart output.
     */
    private static _fillDailyGaps;
    private static _monthsAgo;
    private static _daysAgo;
    private static _isoMonth;
    private static _isoDate;
}
//# sourceMappingURL=dashboard.repository.d.ts.map