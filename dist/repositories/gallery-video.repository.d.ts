import { GalleryVideo } from "@prisma/client";
import { CreateGalleryVideoInput, UpdateGalleryVideoInput, GalleryQueryInput } from "../types/gallery.types";
export declare class GalleryVideoRepository {
    static findActiveVideos(): Promise<GalleryVideo[]>;
    static findById(id: string): Promise<GalleryVideo | null>;
    static findManyWithPagination(query: GalleryQueryInput): Promise<{
        videos: GalleryVideo[];
        total: number;
    }>;
    static create(data: CreateGalleryVideoInput): Promise<GalleryVideo>;
    static update(id: string, data: UpdateGalleryVideoInput): Promise<GalleryVideo>;
    static delete(id: string): Promise<GalleryVideo>;
    static getVideoStats(): Promise<{
        count: number;
        newest: Date | null;
        oldest: Date | null;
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
//# sourceMappingURL=gallery-video.repository.d.ts.map