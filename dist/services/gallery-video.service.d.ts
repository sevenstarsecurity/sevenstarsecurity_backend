import { Request } from "express";
import { GalleryVideo } from "@prisma/client";
import { CreateGalleryVideoInput, UpdateGalleryVideoInput, GalleryQueryInput } from "../types/gallery.types";
export declare class GalleryVideoService {
    static getActiveVideos(): Promise<GalleryVideo[]>;
    static getAdminVideos(query: GalleryQueryInput): Promise<{
        videos: {
            id: string;
            createdAt: Date;
            youtubeUrl: string;
            title: string;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getVideoById(id: string): Promise<GalleryVideo>;
    static createVideo(input: CreateGalleryVideoInput, adminId: string, req: Request): Promise<GalleryVideo>;
    static updateVideo(id: string, input: UpdateGalleryVideoInput, adminId: string, req: Request): Promise<GalleryVideo>;
    static deleteVideo(id: string, adminId: string, req: Request): Promise<GalleryVideo>;
}
//# sourceMappingURL=gallery-video.service.d.ts.map