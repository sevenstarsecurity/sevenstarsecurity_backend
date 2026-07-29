import { Request } from "express";
import { NewsletterRepository } from "../repositories/newsletter.repository";
import { PaginationMeta } from "../helpers/response.helper";
import { NewsletterQueryInput } from "../types/communication.types";
export declare class NewsletterService {
    static subscribe(email: string, adminId: string | undefined, req: Request): Promise<{
        id: string;
        email: string;
        unsubscribeToken: string;
        isSubscribed: boolean;
        subscribedAt: Date;
        unsubscribedAt: Date | null;
    }>;
    static unsubscribeByToken(token: string, req: Request): Promise<{
        id: string;
        email: string;
        unsubscribeToken: string;
        isSubscribed: boolean;
        subscribedAt: Date;
        unsubscribedAt: Date | null;
    }>;
    static verifyToken(token: string): Promise<{
        email: string;
        isSubscribed: boolean;
    }>;
    static getAdminSubscribers(query: NewsletterQueryInput): Promise<{
        subscribers: Awaited<ReturnType<typeof NewsletterRepository.findManyWithPagination>>["subscribers"];
        pagination: PaginationMeta;
    }>;
    static getSubscriberById(id: string): Promise<{
        id: string;
        email: string;
        unsubscribeToken: string;
        isSubscribed: boolean;
        subscribedAt: Date;
        unsubscribedAt: Date | null;
    }>;
    static deleteSubscriber(id: string, adminId: string, req: Request): Promise<void>;
    static exportSubscribers(adminId: string, req: Request): Promise<{
        id: string;
        email: string;
        unsubscribeToken: string;
        isSubscribed: boolean;
        subscribedAt: Date;
        unsubscribedAt: Date | null;
    }[]>;
    static getStats(): Promise<{
        totalSubscribers: number;
        activeSubscribers: number;
        unsubscribed: number;
        todaySubscribers: number;
    }>;
}
//# sourceMappingURL=newsletter.service.d.ts.map