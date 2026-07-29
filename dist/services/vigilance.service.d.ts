import { Request } from "express";
import { VigilanceImage } from "@prisma/client";
import { CreateVigilanceImageInput, UpdateVigilanceImageInput, VigilanceQueryInput, ReorderVigilanceItemInput } from "../types/vigilance.types";
export declare class VigilanceService {
    static getActiveImages(): Promise<VigilanceImage[]>;
    static getAdminImages(query: VigilanceQueryInput): Promise<{
        images: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            cloudinaryId: string;
            displayOrder: number;
            imageUrl: string;
            caption: string | null;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getImageById(id: string): Promise<VigilanceImage>;
    static createImage(input: CreateVigilanceImageInput, adminId: string, req: Request): Promise<VigilanceImage>;
    static updateImage(id: string, input: UpdateVigilanceImageInput, adminId: string, req: Request): Promise<VigilanceImage>;
    static updateImageStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<VigilanceImage>;
    static reorderImages(items: ReorderVigilanceItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteImage(id: string, adminId: string, req: Request): Promise<VigilanceImage>;
}
//# sourceMappingURL=vigilance.service.d.ts.map