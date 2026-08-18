import prisma from "@/lib/prisma";
import {
  DashboardOverview,
  DashboardCharts,
  MonthlyDataPoint,
  DailyDataPoint,
  RecentActivityEntry,
  DashboardRecentActivity,
  DashboardQuickActions,
} from "@/types/dashboard.types";

// ─────────────────────────────────────────────────────────────────────────────
// DashboardRepository — pure Prisma aggregate queries, zero business logic.
//
// Every method uses Promise.all() to parallelise independent queries.
// All GROUP BY / time-series queries are done with prisma.$queryRaw for
// MySQL DATE_FORMAT support; all simple counts use prisma.model.count().
// ─────────────────────────────────────────────────────────────────────────────

export class DashboardRepository {
  // ── Overview ───────────────────────────────────────────────────────────────

  public static async getOverview(): Promise<DashboardOverview> {
    const [
      // Clients
      totalClients,
      activeClients,
      // Leadership
      totalLeaders,
      activeLeaders,
      totalExecutives,
      activeExecutives,
      // Branches
      totalBranches,
      activeBranches,
      totalStaff,
      activeStaff,
      // Gallery
      totalImages,
      totalVideos,
      // Vigilance
      totalVigilance,
      activeVigilance,
      // Newsletter
      totalSubscribers,
      activeSubscribers,
      unsubscribed,
      todaySubscribers,
      // Contact
      totalContacts,
      newContacts,
      readContacts,
      archivedContacts,
      // Social
      totalSocial,
      activeSocial,
    ] = await Promise.all([
      // Clients
      prisma.client.count(),
      prisma.client.count({ where: { isActive: true } }),
      // Leadership
      prisma.leadershipMember.count({ where: { type: "LEADER" } }),
      prisma.leadershipMember.count({ where: { type: "LEADER", isActive: true } }),
      prisma.leadershipMember.count({ where: { type: "EXECUTIVE" } }),
      prisma.leadershipMember.count({ where: { type: "EXECUTIVE", isActive: true } }),
      // Branches
      prisma.branch.count(),
      prisma.branch.count({ where: { isActive: true } }),
      // Staff
      prisma.staff.count(),
      prisma.staff.count({ where: { isActive: true } }),
      // Gallery
      prisma.galleryImage.count(),
      prisma.galleryVideo.count(),
      // Vigilance
      prisma.vigilanceImage.count(),
      prisma.vigilanceImage.count({ where: { isActive: true } }),
      // Newsletter
      prisma.newsletterSubscriber.count(),
      prisma.newsletterSubscriber.count({ where: { isSubscribed: true } }),
      prisma.newsletterSubscriber.count({ where: { isSubscribed: false } }),
      prisma.newsletterSubscriber.count({
        where: {
          subscribedAt: { gte: DashboardRepository._startOfToday() },
        },
      }),
      // Contact
      prisma.contactSubmission.count(),
      prisma.contactSubmission.count({ where: { status: "NEW" } }),
      prisma.contactSubmission.count({ where: { status: "READ" } }),
      prisma.contactSubmission.count({ where: { status: "ARCHIVED" } }),
      // Social
      prisma.socialMediaLink.count(),
      prisma.socialMediaLink.count({ where: { isActive: true } }),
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

  public static async getCharts(): Promise<DashboardCharts> {
    const [
      contactsRaw,
      subscribersRaw,
      galleryRaw,
      activityRaw,
    ] = await Promise.all([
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

  public static async getRecentActivity(): Promise<DashboardRecentActivity> {
    const startOfToday = DashboardRepository._startOfToday();
    const startOfWeek = DashboardRepository._startOfWeek();

    const [logs, totalToday, totalThisWeek] = await Promise.all([
      prisma.activityLog.findMany({
        take: 20,
        orderBy: { createdAt: "desc" },
        include: {
          admin: { select: { name: true } },
        },
      }),
      prisma.activityLog.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.activityLog.count({ where: { createdAt: { gte: startOfWeek } } }),
    ]);

    const entries: RecentActivityEntry[] = logs.map((log) => ({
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

  public static async getQuickActions(): Promise<DashboardQuickActions> {
    const [
      pendingContacts,
      inactiveClients,
      inactiveBranches,
      inactiveSocialLinks,
      activeSubscribersForExport,
      backupConfig,
    ] = await Promise.all([
      prisma.contactSubmission.count({ where: { status: "NEW" } }),
      prisma.client.count({ where: { isActive: false } }),
      prisma.branch.count({ where: { isActive: false } }),
      prisma.socialMediaLink.count({ where: { isActive: false } }),
      prisma.newsletterSubscriber.count({ where: { isSubscribed: true } }),
      prisma.backupConfig.findFirst({ select: { isEnabled: true, lastRunAt: true } }),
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

  public static async getStorageImageCount(): Promise<number> {
    // Count all Cloudinary-backed images across all modules
    const [clients, leaders, gallery, vigilance] = await Promise.all([
      prisma.client.count(),
      prisma.leadershipMember.count(),
      prisma.galleryImage.count(),
      prisma.vigilanceImage.count(),
    ]);
    return clients + leaders + gallery + vigilance;
  }

  // ── Database Health Probe ──────────────────────────────────────────────────

  public static async probeDatabaseLatency(): Promise<number | null> {
    try {
      const start = Date.now();
      await prisma.$queryRaw`SELECT 1`;
      return Date.now() - start;
    } catch {
      return null;
    }
  }

  // ── Private: Time-Series Query Helpers ─────────────────────────────────────

  private static _startOfToday(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private static _startOfWeek(): Date {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /**
   * MySQL-native groupBy using DATE_FORMAT(...) AS DATE.
   * Returns rows as: { month: Date, count: bigint }
   */
  private static async _monthlyContacts(): Promise<MonthlyDataPoint[]> {
    const since = DashboardRepository._monthsAgo(12);

    type Row = { month: Date; count: bigint };
    const rows = await prisma.$queryRaw<Row[]>`
      SELECT
        CAST(DATE_FORMAT(\`createdAt\`, '%Y-%m-01') AS DATE) AS month,
        CAST(COUNT(*) AS SIGNED) AS count
      FROM \`contact_submissions\`
      WHERE \`createdAt\` >= ${since}
      GROUP BY \`month\`
      ORDER BY \`month\` ASC
    `;

    return DashboardRepository._fillMonthlyGaps(rows, 12);
  }

  private static async _monthlySubscribers(): Promise<MonthlyDataPoint[]> {
    const since = DashboardRepository._monthsAgo(12);

    type Row = { month: Date; count: bigint };
    const rows = await prisma.$queryRaw<Row[]>`
      SELECT
        CAST(DATE_FORMAT(\`subscribedAt\`, '%Y-%m-01') AS DATE) AS month,
        CAST(COUNT(*) AS SIGNED) AS count
      FROM \`newsletter_subscribers\`
      WHERE \`subscribedAt\` >= ${since}
      GROUP BY \`month\`
      ORDER BY \`month\` ASC
    `;

    return DashboardRepository._fillMonthlyGaps(rows, 12);
  }

  private static async _monthlyGalleryUploads(): Promise<MonthlyDataPoint[]> {
    const since = DashboardRepository._monthsAgo(12);

    type Row = { month: Date; count: bigint };
    const rows = await prisma.$queryRaw<Row[]>`
      SELECT
        CAST(DATE_FORMAT(\`createdAt\`, '%Y-%m-01') AS DATE) AS month,
        CAST(COUNT(*) AS SIGNED) AS count
      FROM \`gallery_images\`
      WHERE \`createdAt\` >= ${since}
      GROUP BY \`month\`
      ORDER BY \`month\` ASC
    `;

    return DashboardRepository._fillMonthlyGaps(rows, 12);
  }

  private static async _dailyActivity(): Promise<DailyDataPoint[]> {
    const since = DashboardRepository._daysAgo(30);

    type Row = { day: Date; count: bigint };
    const rows = await prisma.$queryRaw<Row[]>`
      SELECT
        CAST(DATE_FORMAT(\`createdAt\`, '%Y-%m-%d') AS DATE) AS day,
        CAST(COUNT(*) AS SIGNED) AS count
      FROM \`activity_logs\`
      WHERE \`createdAt\` >= ${since}
      GROUP BY \`day\`
      ORDER BY \`day\` ASC
    `;

    return DashboardRepository._fillDailyGaps(rows, 30);
  }

  // ── Private: Gap-Fill Helpers ──────────────────────────────────────────────

  /**
   * Ensures every month in the last N months appears in the chart output,
   * filling missing months with count = 0.
   */
  private static _fillMonthlyGaps(
    rows: { month: Date; count: bigint }[],
    months: number
  ): MonthlyDataPoint[] {
    const map = new Map<string, number>();
    for (const r of rows) {
      map.set(DashboardRepository._isoMonth(r.month), Number(r.count));
    }

    const result: MonthlyDataPoint[] = [];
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
  private static _fillDailyGaps(
    rows: { day: Date; count: bigint }[],
    days: number
  ): DailyDataPoint[] {
    const map = new Map<string, number>();
    for (const r of rows) {
      map.set(DashboardRepository._isoDate(r.day), Number(r.count));
    }

    const result: DailyDataPoint[] = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = DashboardRepository._isoDate(d);
      result.push({ date: key, count: map.get(key) ?? 0 });
    }

    return result;
  }

  private static _monthsAgo(n: number): Date {
    const d = new Date();
    d.setMonth(d.getMonth() - n);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private static _daysAgo(n: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  private static _isoMonth(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  private static _isoDate(d: Date): string {
    return d.toISOString().slice(0, 10);
  }
}
