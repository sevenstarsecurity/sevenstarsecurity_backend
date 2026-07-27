import { UPLOAD_CONSTANTS } from "@/constants/upload.constants";

export function getFileExtension(filename: string): string {
  if (!filename || !filename.includes(".")) return "";
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function isValidMimeType(mimeType: string): boolean {
  return (UPLOAD_CONSTANTS.ALLOWED_ALL_TYPES as readonly string[]).includes(mimeType);
}

export function isValidFileSize(sizeInBytes: number, isPdf = false): boolean {
  const maxSize = isPdf ? UPLOAD_CONSTANTS.MAX_PDF_SIZE_BYTES : UPLOAD_CONSTANTS.MAX_IMAGE_SIZE_BYTES;
  return sizeInBytes > 0 && sizeInBytes <= maxSize;
}

export function generatePublicId(originalFilename: string, prefix = "img"): string {
  const extension = getFileExtension(originalFilename);
  const nameWithoutExt = originalFilename.substring(0, originalFilename.lastIndexOf(".")) || originalFilename;
  const sanitized = nameWithoutExt.toLowerCase().replace(/[^\w-]/g, "-").replace(/-+/g, "-");
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${sanitized}_${timestamp}_${randomStr}`;
}

export function calculateFileSizeMB(sizeInBytes: number): number {
  return Number((sizeInBytes / (1024 * 1024)).toFixed(2));
}
