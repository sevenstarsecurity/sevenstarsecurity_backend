import prisma from "@/lib/prisma";
import { NewsletterSubscriber, Prisma } from "@prisma/client";
import { NewsletterQueryInput } from "@/types/communication.types";

export class NewsletterRepository {
  // ── Finders ───────────────────────────────────────────────────────────────

  public static async findByEmail(email: string): Promise<NewsletterSubscriber | null> {
    return prisma.newsletterSubscriber.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  public static async findByToken(token: string): Promise<NewsletterSubscriber | null> {
    return prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: token },
    });
  }

  public static async findById(id: string): Promise<NewsletterSubscriber | null> {
    return prisma.newsletterSubscriber.findUnique({
      where: { id },
    });
  }

  // ── Query with Search & Pagination ────────────────────────────────────────

  public static async findManyWithPagination(
    query: NewsletterQueryInput
  ): Promise<{ subscribers: NewsletterSubscriber[]; total: number }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.NewsletterSubscriberWhereInput = {};

    if (query.search) {
      where.email = { contains: query.search, mode: "insensitive" };
    }

    if (query.status === "subscribed") {
      where.isSubscribed = true;
    } else if (query.status === "unsubscribed") {
      where.isSubscribed = false;
    }

    const [subscribers, total] = await Promise.all([
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { subscribedAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.newsletterSubscriber.count({ where }),
    ]);

    return { subscribers, total };
  }

  public static async findAllForExport(): Promise<NewsletterSubscriber[]> {
    return prisma.newsletterSubscriber.findMany({
      orderBy: { subscribedAt: "desc" },
    });
  }

  // ── Mutations ─────────────────────────────────────────────────────────────

  public static async create(
    email: string,
    unsubscribeToken: string
  ): Promise<NewsletterSubscriber> {
    return prisma.newsletterSubscriber.create({
      data: {
        email: email.toLowerCase(),
        unsubscribeToken,
        isSubscribed: true,
      },
    });
  }

  public static async resubscribe(
    id: string,
    unsubscribeToken: string
  ): Promise<NewsletterSubscriber> {
    return prisma.newsletterSubscriber.update({
      where: { id },
      data: {
        isSubscribed: true,
        unsubscribedAt: null,
        unsubscribeToken,
        subscribedAt: new Date(),
      },
    });
  }

  public static async unsubscribe(id: string): Promise<NewsletterSubscriber> {
    return prisma.newsletterSubscriber.update({
      where: { id },
      data: {
        isSubscribed: false,
        unsubscribedAt: new Date(),
      },
    });
  }

  public static async delete(id: string): Promise<NewsletterSubscriber> {
    return prisma.newsletterSubscriber.delete({ where: { id } });
  }

  // ── Statistics Aggregation ────────────────────────────────────────────────

  public static async getStats(): Promise<{
    totalSubscribers: number;
    activeSubscribers: number;
    unsubscribed: number;
    todaySubscribers: number;
  }> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [totalSubscribers, activeSubscribers, unsubscribed, todaySubscribers] =
      await Promise.all([
        prisma.newsletterSubscriber.count(),
        prisma.newsletterSubscriber.count({ where: { isSubscribed: true } }),
        prisma.newsletterSubscriber.count({ where: { isSubscribed: false } }),
        prisma.newsletterSubscriber.count({
          where: { subscribedAt: { gte: startOfToday } },
        }),
      ]);

    return {
      totalSubscribers,
      activeSubscribers,
      unsubscribed,
      todaySubscribers,
    };
  }

  // ── Activity Log Writer ───────────────────────────────────────────────────

  public static async writeActivityLog(data: {
    adminId?: string;
    action: string;
    entity: string;
    entityId?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    oldData?: any;
    newData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
