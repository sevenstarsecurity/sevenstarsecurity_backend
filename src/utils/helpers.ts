import { PaginationMeta } from "@/helpers/response.helper";

export interface PaginationOptions {
  page?: number | string;
  limit?: number | string;
}

export function paginationHelper(
  options: PaginationOptions,
  totalItems: number
): { skip: number; take: number; meta: PaginationMeta } {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(options.limit) || 10));

  const skip = (page - 1) * limit;
  const take = limit;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    skip,
    take,
    meta: {
      page,
      limit,
      total: totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export function generateSlug(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateUniqueFilename(originalName: string): string {
  const extension = originalName.split(".").pop() || "";
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${timestamp}-${randomStr}.${extension}`;
}

export function sanitizeString(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}
