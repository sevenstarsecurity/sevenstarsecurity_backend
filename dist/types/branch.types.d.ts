import { Branch, BranchStaff } from "@prisma/client";
export interface CreateBranchInput {
    name: string;
    address: string;
    phone?: string;
    mobile?: string;
    email?: string;
    latitude?: number;
    longitude?: number;
    googleMapsUrl?: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface UpdateBranchInput {
    name?: string;
    address?: string;
    phone?: string;
    mobile?: string;
    email?: string;
    latitude?: number;
    longitude?: number;
    googleMapsUrl?: string;
    displayOrder?: number;
    isActive?: boolean;
}
export interface BranchQueryInput {
    page?: number;
    limit?: number;
    search?: string;
    status?: "active" | "inactive" | "all";
}
export interface ReorderBranchItemInput {
    id: string;
    displayOrder: number;
}
export type BranchResponse = Branch & {
    staffMembers?: BranchStaff[];
};
//# sourceMappingURL=branch.types.d.ts.map