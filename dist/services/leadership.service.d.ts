import { Request } from "express";
import { LeadershipMember, LeadershipType } from "@prisma/client";
import { CreateLeaderInput, UpdateLeaderInput, LeaderQueryInput, ReorderLeaderItemInput } from "../types/leadership.types";
export declare class LeadershipService {
    /**
     * Returns all active members of the given type, ordered by displayOrder ASC.
     * No authentication required — intended for the public-facing website.
     */
    static getActiveMembers(type: LeadershipType): Promise<LeadershipMember[]>;
    static getAdminMembers(type: LeadershipType, query: LeaderQueryInput): Promise<{
        members: {
            type: import(".prisma/client").$Enums.LeadershipType;
            message: string | null;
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
    static getMemberById(id: string): Promise<LeadershipMember>;
    static createLeader(input: CreateLeaderInput, adminId: string, req: Request): Promise<LeadershipMember>;
    static updateLeader(id: string, input: UpdateLeaderInput, adminId: string, req: Request): Promise<LeadershipMember>;
    static updateMemberStatus(id: string, isActive: boolean, adminId: string, req: Request): Promise<LeadershipMember>;
    static reorderLeaders(items: ReorderLeaderItemInput[], adminId: string, req: Request, type?: LeadershipType): Promise<void>;
    static deleteLeader(id: string, adminId: string, req: Request): Promise<LeadershipMember>;
    static getExecutives(query: LeaderQueryInput): Promise<{
        members: {
            type: import(".prisma/client").$Enums.LeadershipType;
            message: string | null;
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
    static createExecutive(input: Omit<CreateLeaderInput, "type">, adminId: string, req: Request): Promise<LeadershipMember>;
    static updateExecutive(id: string, input: UpdateLeaderInput, adminId: string, req: Request): Promise<LeadershipMember>;
    static deleteExecutive(id: string, adminId: string, req: Request): Promise<LeadershipMember>;
    static reorderExecutives(items: ReorderLeaderItemInput[], adminId: string, req: Request): Promise<void>;
}
//# sourceMappingURL=leadership.service.d.ts.map