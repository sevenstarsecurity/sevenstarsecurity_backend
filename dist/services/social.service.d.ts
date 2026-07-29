import { Request } from "express";
import { SocialMediaLink } from "@prisma/client";
import { CreateSocialLinkInput, UpdateSocialLinkInput, SocialLinkQueryInput, ReorderSocialItemInput } from "../types/social.types";
export declare class SocialService {
    static getActiveLinks(): Promise<SocialMediaLink[]>;
    static getAdminLinks(query: SocialLinkQueryInput): Promise<{
        links: {
            url: string;
            id: string;
            isActive: boolean;
            updatedAt: Date;
            displayOrder: number;
            platform: import(".prisma/client").$Enums.SocialPlatform;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getLinkById(id: string): Promise<SocialMediaLink>;
    static createLink(input: CreateSocialLinkInput, adminId: string, req: Request): Promise<SocialMediaLink>;
    static updateLink(id: string, input: UpdateSocialLinkInput, adminId: string, req: Request): Promise<SocialMediaLink>;
    static updateLinkStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<SocialMediaLink>;
    static reorderLinks(items: ReorderSocialItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteLink(id: string, adminId: string, req: Request): Promise<SocialMediaLink>;
}
//# sourceMappingURL=social.service.d.ts.map