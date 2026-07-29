import { NewsletterSubscriber } from "@prisma/client";
import { NewsletterQueryInput } from "../types/communication.types";
export declare class NewsletterRepository {
    static findByEmail(email: string): Promise<NewsletterSubscriber | null>;
    static findByToken(token: string): Promise<NewsletterSubscriber | null>;
    static findById(id: string): Promise<NewsletterSubscriber | null>;
    static findManyWithPagination(query: NewsletterQueryInput): Promise<{
        subscribers: NewsletterSubscriber[];
        total: number;
    }>;
    static findAllForExport(): Promise<NewsletterSubscriber[]>;
    static create(email: string, unsubscribeToken: string): Promise<NewsletterSubscriber>;
    static resubscribe(id: string, unsubscribeToken: string): Promise<NewsletterSubscriber>;
    static unsubscribe(id: string): Promise<NewsletterSubscriber>;
    static delete(id: string): Promise<NewsletterSubscriber>;
    static getStats(): Promise<{
        totalSubscribers: number;
        activeSubscribers: number;
        unsubscribed: number;
        todaySubscribers: number;
    }>;
    static writeActivityLog(data: {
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
    }): Promise<void>;
}
//# sourceMappingURL=newsletter.repository.d.ts.map