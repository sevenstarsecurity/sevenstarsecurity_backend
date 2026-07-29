import { Request } from "express";
import { GalleryImage } from "@prisma/client";
import { CreateGalleryImageInput, UpdateGalleryImageInput, GalleryQueryInput, ReorderGalleryImageInput, GalleryStats } from "../types/gallery.types";
export declare class GalleryImageService {
    static getActiveImages(): Promise<GalleryImage[]>;
    static getAdminImages(query: GalleryQueryInput): Promise<{
        images: {
            id: string;
            createdAt: Date;
            cloudinaryId: string;
            displayOrder: number;
            imageUrl: string;
            caption: string | null;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getImageById(id: string): Promise<GalleryImage>;
    static createImage(input: CreateGalleryImageInput, adminId: string, req: Request): Promise<GalleryImage>;
    static createBulkImages(imagesInput: CreateGalleryImageInput[], adminId: string, req: Request): Promise<GalleryImage[]>;
    static updateImage(id: string, input: UpdateGalleryImageInput, adminId: string, req: Request): Promise<GalleryImage>;
    static reorderImages(items: ReorderGalleryImageInput[], adminId: string, req: Request): Promise<void>;
    static deleteImage(id: string, adminId: string, req: Request): Promise<GalleryImage>;
    static deleteBulkImages(ids: string[], adminId: string, req: Request): Promise<{
        deletedCount: number;
    }>;
    static getGalleryStats(): Promise<GalleryStats>;
}
//# sourceMappingURL=gallery-image.service.d.ts.map