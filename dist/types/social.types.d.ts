import { SocialMediaLink, SocialPlatform } from "@prisma/client";
export interface CreateSocialLinkInput {
    platform: SocialPlatform;
    url: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface UpdateSocialLinkInput {
    platform?: SocialPlatform;
    url?: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface SocialLinkQueryInput {
    page?: number;
    limit?: number;
    platform?: SocialPlatform;
    status?: "active" | "inactive" | "all";
}
export interface ReorderSocialItemInput {
    id: string;
    displayOrder: number;
}
export type SocialLinkResponse = SocialMediaLink;
//# sourceMappingURL=social.types.d.ts.map