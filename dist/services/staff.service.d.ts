import { Request } from "express";
import { Staff } from "@prisma/client";
import { CreateStaffInput, UpdateStaffInput, StaffQueryInput, ReorderStaffItemInput } from "../types/staff.types";
export declare class StaffService {
    /**
     * Returns all active staff members, ordered by displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static getActiveStaff(): Promise<Staff[]>;
    static getAdminStaff(query: StaffQueryInput): Promise<{
        staff: {
            name: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            cloudinaryId: string;
            displayOrder: number;
            role: string;
            imageUrl: string;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getStaffById(id: string): Promise<Staff>;
    static createStaff(input: CreateStaffInput, adminId: string, req: Request): Promise<Staff>;
    static updateStaff(id: string, input: UpdateStaffInput, adminId: string, req: Request): Promise<Staff>;
    static updateStaffStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<Staff>;
    static reorderStaff(items: ReorderStaffItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteStaff(id: string, adminId: string, req: Request): Promise<Staff>;
}
//# sourceMappingURL=staff.service.d.ts.map