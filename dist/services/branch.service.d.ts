import { Request } from "express";
import { Branch } from "@prisma/client";
import { CreateBranchInput, UpdateBranchInput, BranchQueryInput, ReorderBranchItemInput } from "../types/branch.types";
export declare class BranchService {
    static getActiveBranches(): Promise<Branch[]>;
    static getActiveBranchById(id: string): Promise<Branch>;
    static getAdminBranches(query: BranchQueryInput): Promise<{
        branches: {
            name: string;
            id: string;
            email: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            displayOrder: number;
            address: string;
            phone: string;
            mobile: string | null;
            latitude: number | null;
            longitude: number | null;
            googleMapsUrl: string | null;
        }[];
        pagination: import("../helpers/response.helper").PaginationMeta;
    }>;
    static getBranchById(id: string): Promise<Branch>;
    static createBranch(input: CreateBranchInput, adminId: string, req: Request): Promise<Branch>;
    static updateBranch(id: string, input: UpdateBranchInput, adminId: string, req: Request): Promise<Branch>;
    static updateBranchStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<Branch>;
    static reorderBranches(items: ReorderBranchItemInput[], adminId: string, req: Request): Promise<void>;
    static deleteBranch(id: string, adminId: string, req: Request): Promise<Branch>;
}
//# sourceMappingURL=branch.service.d.ts.map