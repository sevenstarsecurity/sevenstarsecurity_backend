import { PaginationMeta } from "../helpers/response.helper";
export interface PaginationOptions {
    page?: number | string;
    limit?: number | string;
}
export declare function paginationHelper(options: PaginationOptions, totalItems: number): {
    skip: number;
    take: number;
    meta: PaginationMeta;
};
export declare function generateSlug(str: string): string;
export declare function generateUniqueFilename(originalName: string): string;
export declare function sanitizeString(str: string): string;
//# sourceMappingURL=helpers.d.ts.map