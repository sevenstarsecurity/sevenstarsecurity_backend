import { GalleryImage, Prisma } from "@prisma/client";
import { CreateGalleryImageInput, UpdateGalleryImageInput, GalleryQueryInput, ReorderGalleryImageInput } from "../types/gallery.types";
export declare class GalleryImageRepository {
    static findActiveImages(): Promise<GalleryImage[]>;
    static findById(id: string): Promise<GalleryImage | null>;
    static findByIds(ids: string[]): Promise<GalleryImage[]>;
    static findByDisplayOrder(order: number, excludeId?: string): Promise<GalleryImage | null>;
    static findHighestDisplayOrder(): Promise<number>;
    static findManyWithPagination(query: GalleryQueryInput): Promise<{
        images: GalleryImage[];
        total: number;
    }>;
    static shiftDisplayOrders(fromOrder: number, options?: {
        toOrder?: number;
        increment?: number;
        excludeId?: string;
    }): Promise<void>;
    static create(data: CreateGalleryImageInput): Promise<GalleryImage>;
    static createMany(imagesData: CreateGalleryImageInput[]): Promise<GalleryImage[]>;
    static update(id: string, data: UpdateGalleryImageInput): Promise<GalleryImage>;
    static reorder(items: ReorderGalleryImageInput[]): Promise<void>;
    static delete(id: string): Promise<GalleryImage>;
    static deleteManyInTransaction(ids: string[]): Promise<Prisma.BatchPayload>;
    static getImageStats(): Promise<{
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
//# sourceMappingURL=gallery-image.repository.d.ts.map