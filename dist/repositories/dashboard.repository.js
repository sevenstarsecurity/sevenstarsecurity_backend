"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
// ─────────────────────────────────────────────────────────────────────────────
// DashboardRepository — pure Prisma aggregate queries, zero business logic.
//
// Every method uses Promise.all() to parallelise independent queries.
// All GROUP BY / time-series queries are done with prisma.$queryRaw for
// PostgreSQL DATE_TRUNC support; all simple counts use prisma.model.count().
// ─────────────────────────────────────────────────────────────────────────────
class DashboardRepository {
    // ── Overview ───────────────────────────────────────────────────────────────
    static async getOverview() {
        const [
        // Clients
        totalClients, activeClients, 
        // Leadership
        totalLeaders, activeLeaders, totalExecutives, activeExecutives, 
        // Branches
        totalBranches, activeBranches, totalStaff, activeStaff, 
        // Gallery
        totalImages, totalVideos, 
        // Vigilance
        totalVigilance, activeVigilance, 
        // Newsletter
        totalSubscribers, activeSubscribers, unsubscribed, todaySubscribers, 
        // Contact
        totalContacts, newContacts, readContacts, archivedContacts, 
        // Social
        totalSocial, activeSocial,] = await Promise.all([
            // Clients
            prisma_1.default.client.count(),
            prisma_1.default.client.count({ where: { isActive: true } }),
            // Leadership
            prisma_1.default.leadershipMember.count({ where: { type: "LEADER" } }),
            prisma_1.default.leadershipMember.count({ where: { type: "LEADER", isActive: true } }),
            prisma_1.default.leadershipMember.count({ where: { type: "EXECUTIVE" } }),
            prisma_1.default.leadershipMember.count({ where: { type: "EXECUTIVE", isActive: true } }),
            // Branches
            prisma_1.default.branch.count(),
            prisma_1.default.branch.count({ where: { isActive: true } }),
            // Staff
            prisma_1.default.staff.count(),
            prisma_1.default.staff.count({ where: { isActive: true } }),
            // Gallery
            prisma_1.default.galleryImage.count(),
            prisma_1.default.galleryVideo.count(),
            // Vigilance
            prisma_1.default.vigilanceImage.count(),
            prisma_1.default.vigilanceImage.count({ where: { isActive: true } }),
            // Newsletter
            prisma_1.default.newsletterSubscriber.count(),
            prisma_1.default.newsletterSubscriber.count({ where: { isSubscribed: true } }),
            prisma_1.default.newsletterSubscriber.count({ where: { isSubscribed: false } }),
            prisma_1.default.newsletterSubscriber.count({
                where: {
                    subscribedAt: { gte: DashboardRepository._startOfToday() },
                },
            }),
            // Contact
            prisma_1.default.contactSubmission.count(),
            prisma_1.default.contactSubmission.count({ where: { status: "NEW" } }),
            prisma_1.default.contactSubmission.count({ where: { status: "READ" } }),
            prisma_1.default.contactSubmission.count({ where: { status: "ARCHIVED" } }),
            // Social
            prisma_1.default.socialMediaLink.count(),
            prisma_1.default.socialMediaLink.count({ where: { isActive: true } }),
        ]);
        return {
            clients: {
                total: totalClients,
                active: activeClients,
                inactive: totalClients - activeClients,
            },
            leadership: {
                totalLeaders,
                activeLeaders,
                totalExecutives,
                activeExecutives,
            },
            branches: {
                total: totalBranches,
                active: activeBranches,
                inactive: totalBranches - activeBranches,
                totalStaff,
                activeStaff,
            },
            gallery: {
                totalImages,
                totalVideos,
            },
            vigilance: {
                totalImages: totalVigilance,
                activeImages: activeVigilance,
            },
            newsletter: {
                totalSubscribers,
                activeSubscribers,
                unsubscribed,
                todaySubscribers,
            },
            contact: {
                totalSubmissions: totalContacts,
                newSubmissions: newContacts,
                readSubmissions: readContacts,
                archivedSubmissions: archivedContacts,
            },
            social: {
                totalPlatforms: totalSocial,
                activePlatforms: activeSocial,
            },
        };
    }
    // ── Charts — Time-Series ───────────────────────────────────────────────────
    static async getCharts() {
        const [contactsRaw, subscribersRaw, galleryRaw, activityRaw,] = await Promise.all([
            DashboardRepository._monthlyContacts(),
            DashboardRepository._monthlySubscribers(),
            DashboardRepository._monthlyGalleryUploads(),
            DashboardRepository._dailyActivity(),
        ]);
        return {
            contactsPerMonth: contactsRaw,
            subscribersPerMonth: subscribersRaw,
            galleryUploadsPerMonth: galleryRaw,
            activityPerDay: activityRaw,
        };
    }
    // ── Recent Activity ────────────────────────────────────────────────────────
    static async getRecentActivity() {
        const startOfToday = DashboardRepository._startOfToday();
        const startOfWeek = DashboardRepository._startOfWeek();
        const [logs, totalToday, totalThisWeek] = await Promise.all([
            prisma_1.default.activityLog.findMany({
                take: 20,
                orderBy: { createdAt: "desc" },
                include: {
                    admin: { select: { name: true } },
                },
            }),
            prisma_1.default.activityLog.count({ where: { createdAt: { gte: startOfToday } } }),
            prisma_1.default.activityLog.count({ where: { createdAt: { gte: startOfWeek } } }),
        ]);
        const entries = logs.map((log) => ({
            id: log.id,
            adminId: log.adminId,
            adminName: log.admin?.name ?? null,
            action: log.action,
            entity: log.entity,
            entityId: log.entityId,
            ipAddress: log.ipAddress,
            requestMethod: log.requestMethod,
            createdAt: log.createdAt,
        }));
        return { logs: entries, totalToday, totalThisWeek };
    }
    // ── Quick Actions ──────────────────────────────────────────────────────────
    static async getQuickActions() {
        const [pendingContacts, inactiveClients, inactiveBranches, inactiveSocialLinks, activeSubscribersForExport, backupConfig,] = await Promise.all([
            prisma_1.default.contactSubmission.count({ where: { status: "NEW" } }),
            prisma_1.default.client.count({ where: { isActive: false } }),
            prisma_1.default.branch.count({ where: { isActive: false } }),
            prisma_1.default.socialMediaLink.count({ where: { isActive: false } }),
            prisma_1.default.newsletterSubscriber.count({ where: { isSubscribed: true } }),
            prisma_1.default.backupConfig.findFirst({ select: { isEnabled: true, lastRunAt: true } }),
        ]);
        return {
            pendingContacts,
            inactiveClients,
            inactiveBranches,
            inactiveSocialLinks,
            newsletterExportAvailable: activeSubscribersForExport > 0,
            activeSubscribersForExport,
            backupEnabled: backupConfig?.isEnabled ?? false,
            lastBackupAt: backupConfig?.lastRunAt ?? null,
        };
    }
    // ── Storage — DB-level image count ─────────────────────────────────────────
    static async getStorageImageCount() {
        // Count all Cloudinary-backed images across all modules
        const [clients, leaders, gallery, vigilance] = await Promise.all([
            prisma_1.default.client.count(),
            prisma_1.default.leadershipMember.count(),
            prisma_1.default.galleryImage.count(),
            prisma_1.default.vigilanceImage.count(),
        ]);
        return clients + leaders + gallery + vigilance;
    }
    // ── Database Health Probe ──────────────────────────────────────────────────
    static async probeDatabaseLatency() {
        try {
            const start = Date.now();
            await prisma_1.default.$queryRaw `SELECT 1`;
            return Date.now() - start;
        }
        catch {
            return null;
        }
    }
    // ── Private: Time-Series Query Helpers ─────────────────────────────────────
    static _startOfToday() {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }
    static _startOfWeek() {
        const d = new Date();
        d.setDate(d.getDate() - d.getDay());
        d.setHours(0, 0, 0, 0);
        return d;
    }
    /**
     * PostgreSQL-native DATE_TRUNC('month', ...) groupBy.
     * Returns rows as: { month: Date, count: BigInt }
     */
    static async _monthlyContacts() {
        const since = DashboardRepository._monthsAgo(12);
        const rows = await prisma_1.default.$queryRaw `
      SELECT
        DATE_TRUNC('month', "createdAt") AS month,
        COUNT(*)::BIGINT AS count
      FROM contact_submissions
      WHERE "createdAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
        return DashboardRepository._fillMonthlyGaps(rows, 12);
    }
    static async _monthlySubscribers() {
        const since = DashboardRepository._monthsAgo(12);
        const rows = await prisma_1.default.$queryRaw `
      SELECT
        DATE_TRUNC('month', "subscribedAt") AS month,
        COUNT(*)::BIGINT AS count
      FROM newsletter_subscribers
      WHERE "subscribedAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
        return DashboardRepository._fillMonthlyGaps(rows, 12);
    }
    static async _monthlyGalleryUploads() {
        const since = DashboardRepository._monthsAgo(12);
        const rows = await prisma_1.default.$queryRaw `
      SELECT
        DATE_TRUNC('month', "createdAt") AS month,
        COUNT(*)::BIGINT AS count
      FROM gallery_images
      WHERE "createdAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
        return DashboardRepository._fillMonthlyGaps(rows, 12);
    }
    static async _dailyActivity() {
        const since = DashboardRepository._daysAgo(30);
        const rows = await prisma_1.default.$queryRaw `
      SELECT
        DATE_TRUNC('day', "createdAt") AS day,
        COUNT(*)::BIGINT AS count
      FROM activity_logs
      WHERE "createdAt" >= ${since}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
        return DashboardRepository._fillDailyGaps(rows, 30);
    }
    // ── Private: Gap-Fill Helpers ──────────────────────────────────────────────
    /**
     * Ensures every month in the last N months appears in the chart output,
     * filling missing months with count = 0.
     */
    static _fillMonthlyGaps(rows, months) {
        const map = new Map();
        for (const r of rows) {
            map.set(DashboardRepository._isoMonth(r.month), Number(r.count));
        }
        const result = [];
        const now = new Date();
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = DashboardRepository._isoMonth(d);
            result.push({
                month: key,
                label: d.toLocaleString("en-US", { month: "short", year: "numeric" }),
                count: map.get(key) ?? 0,
            });
        }
        return result;
    }
    /**
     * Ensures every day in the last N days appears in the chart output.
     */
    static _fillDailyGaps(rows, days) {
        const map = new Map();
        for (const r of rows) {
            map.set(DashboardRepository._isoDate(r.day), Number(r.count));
        }
        const result = [];
        const now = new Date();
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const key = DashboardRepository._isoDate(d);
            result.push({ date: key, count: map.get(key) ?? 0 });
        }
        return result;
    }
    static _monthsAgo(n) {
        const d = new Date();
        d.setMonth(d.getMonth() - n);
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    }
    static _daysAgo(n) {
        const d = new Date();
        d.setDate(d.getDate() - n);
        d.setHours(0, 0, 0, 0);
        return d;
    }
    static _isoMonth(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }
    static _isoDate(d) {
        return d.toISOString().slice(0, 10);
    }
}
exports.DashboardRepository = DashboardRepository;
//# sourceMappingURL=dashboard.repository.js.map