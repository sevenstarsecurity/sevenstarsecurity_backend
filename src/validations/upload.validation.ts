import { SUPPORTED_FOLDERS, UPLOAD_CONSTANTS, FolderName } from "@/constants/upload.constants";
import { getFileExtension } from "@/utils/file.utils";
import { ValidationError, AppError } from "@/errors";

export function validateFolder(folder: string): FolderName {
  if (!folder || !SUPPORTED_FOLDERS.includes(folder.toLowerCase() as FolderName)) {
    throw new ValidationError(
      `Invalid folder '${folder}'. Supported folders: ${SUPPORTED_FOLDERS.join(", ")}`
    );
  }
  return folder.toLowerCase() as FolderName;
}

export function validateSingleFile(file: File): void {
  if (!file || !(file instanceof File) || file.size === 0) {
    throw new ValidationError("File is required and cannot be empty");
  }

  const extension = getFileExtension(file.name);
  const isPdf = file.type === "application/pdf" || extension === "pdf";
  const isImage = UPLOAD_CONSTANTS.ALLOWED_IMAGE_TYPES.includes(file.type as any) ||
    UPLOAD_CONSTANTS.ALLOWED_IMAGE_EXTENSIONS.includes(extension as any);

  if (!isPdf && !isImage) {
    throw new ValidationError(
      `Unsupported file format (${file.type || file.name}). Allowed formats: JPG, JPEG, PNG, WEBP, SVG, PDF`
    );
  }

  if (isPdf && file.size > UPLOAD_CONSTANTS.MAX_PDF_SIZE_BYTES) {
    throw new AppError("PDF file size exceeds maximum allowed limit of 20 MB", 413);
  }

  if (isImage && file.size > UPLOAD_CONSTANTS.MAX_IMAGE_SIZE_BYTES) {
    throw new AppError("Image file size exceeds maximum allowed limit of 5 MB", 413);
  }
}

export function validateBatchFiles(files: File[]): void {
  if (!files || files.length === 0) {
    throw new ValidationError("At least one file is required for upload");
  }
  if (files.length > UPLOAD_CONSTANTS.MAX_BATCH_UPLOAD_COUNT) {
    throw new ValidationError(
      `Batch upload exceeds maximum limit of ${UPLOAD_CONSTANTS.MAX_BATCH_UPLOAD_COUNT} images`
    );
  }
  files.forEach((file) => validateSingleFile(file));
}
