import { Request } from "express";
import { randomUUID } from "crypto";
import { NewsletterRepository } from "@/repositories/newsletter.repository";
import { PaginationMeta } from "@/helpers/response.helper";
import { ConflictError, NotFoundError, ValidationError } from "@/errors";
import { NewsletterQueryInput } from "@/types/communication.types";
export class NewsletterService {
  // ── Subscribe ──────────────────────────────────────────────────────────────

  public static async subscribe(
    email: string,
    adminId: string | undefined,
    req: Request
  ) {
    const existing = await NewsletterRepository.findByEmail(email);

    let subscriber;

    if (existing) {
      if (existing.isSubscribed) {
        throw new ConflictError("This email is already subscribed to the newsletter.");
      }
      // Re-subscribe — generate a fresh token
      const newToken = randomUUID();
      subscriber = await NewsletterRepository.resubscribe(existing.id, newToken);

      await NewsletterRepository.writeActivityLog({
        adminId,
        action: "NEWSLETTER_RESUBSCRIBE",
        entity: "NewsletterSubscriber",
        entityId: subscriber.id,
        ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "",
        requestMethod: req.method,
        requestUrl: req.url,
        newData: { email: subscriber.email },
      });
    } else {
      const token = randomUUID();
      subscriber = await NewsletterRepository.create(email, token);

      await NewsletterRepository.writeActivityLog({
        adminId,
        action: "NEWSLETTER_SUBSCRIBE",
        entity: "NewsletterSubscriber",
        entityId: subscriber.id,
        ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "",
        requestMethod: req.method,
        requestUrl: req.url,
        newData: { email: subscriber.email },
      });
    }

    return subscriber;
  }

  // ── Unsubscribe by Token ──────────────────────────────────────────────────

  public static async unsubscribeByToken(token: string, req: Request) {
    const subscriber = await NewsletterRepository.findByToken(token);

    if (!subscriber) {
      throw new NotFoundError("Invalid or expired unsubscribe token.");
    }

    if (!subscriber.isSubscribed) {
      throw new ConflictError("This email is already unsubscribed.");
    }

    const updated = await NewsletterRepository.unsubscribe(subscriber.id);

    await NewsletterRepository.writeActivityLog({
      action: "NEWSLETTER_UNSUBSCRIBE",
      entity: "NewsletterSubscriber",
      entityId: updated.id,
        ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "",
        requestMethod: req.method,
        requestUrl: req.url,
        oldData: { isSubscribed: true },
        newData: { isSubscribed: false },
    });

    return updated;
  }

  // ── Verify Token (Check if valid, return subscriber info) ─────────────────

  public static async verifyToken(token: string) {
    const subscriber = await NewsletterRepository.findByToken(token);
    if (!subscriber) {
      throw new NotFoundError("Invalid or expired token.");
    }
    return {
      email: subscriber.email,
      isSubscribed: subscriber.isSubscribed,
    };
  }

  // ── Admin: List Subscribers ───────────────────────────────────────────────

  public static async getAdminSubscribers(query: NewsletterQueryInput): Promise<{
    subscribers: Awaited<ReturnType<typeof NewsletterRepository.findManyWithPagination>>["subscribers"];
    pagination: PaginationMeta;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));

    const { subscribers, total } =
      await NewsletterRepository.findManyWithPagination(query);

    const totalPages = Math.ceil(total / limit);

    return {
      subscribers,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // ── Admin: Get Subscriber By ID ──────────────────────────────────────────

  public static async getSubscriberById(id: string) {
    const subscriber = await NewsletterRepository.findById(id);
    if (!subscriber) throw new NotFoundError("Subscriber not found.");
    return subscriber;
  }

  // ── Admin: Delete Subscriber ──────────────────────────────────────────────

  public static async deleteSubscriber(
    id: string,
    adminId: string,
    req: Request
  ) {
    const existing = await NewsletterRepository.findById(id);
    if (!existing) throw new NotFoundError("Subscriber not found.");

    await NewsletterRepository.delete(id);

    await NewsletterRepository.writeActivityLog({
      adminId,
      action: "NEWSLETTER_DELETE",
      entity: "NewsletterSubscriber",
      entityId: id,
        ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "",
        requestMethod: req.method,
        requestUrl: req.url,
        oldData: { email: existing.email },
    });
  }

  // ── Admin: Export ─────────────────────────────────────────────────────────

  public static async exportSubscribers(adminId: string, req: Request) {
    const subscribers = await NewsletterRepository.findAllForExport();

    await NewsletterRepository.writeActivityLog({
      adminId,
      action: "NEWSLETTER_EXPORT",
      entity: "NewsletterSubscriber",
      ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
      userAgent: req.headers["user-agent"] || "",
      requestMethod: req.method,
      requestUrl: req.url,
    });

    return subscribers;
  }

  // ── Admin: Stats ──────────────────────────────────────────────────────────

  public static async getStats() {
    return NewsletterRepository.getStats();
  }
}

