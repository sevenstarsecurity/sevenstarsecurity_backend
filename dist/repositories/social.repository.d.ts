import { SocialMediaLink, SocialPlatform } from "@prisma/client";
import { CreateSocialLinkInput, UpdateSocialLinkInput, SocialLinkQueryInput, ReorderSocialItemInput } from "../types/social.types";
export declare class SocialRepository {
    static findActiveLinks(): Promise<SocialMediaLink[]>;
    static findById(id: string): Promise<SocialMediaLink | null>;
    static findByPlatform(platform: SocialPlatform, excludeId?: string): Promise<SocialMediaLink | null>;
    static findByDisplayOrder(order: number, excludeId?: string): Promise<SocialMediaLink | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: SocialLinkQueryInput): Promise<{
        links: SocialMediaLink[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateSocialLinkInput): Promise<SocialMediaLink>;
    static update(id: string, data: UpdateSocialLinkInput): Promise<SocialMediaLink>;
    static updateStatus(id: string, isActive: boolean): Promise<SocialMediaLink>;
    static reorder(items: ReorderSocialItemInput[]): Promise<void>;
    static delete(id: string): Promise<SocialMediaLink>;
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
//# sourceMappingURL=social.repository.d.ts.map