import cloudinary from "@/lib/cloudinary";
import { Request } from "express";
import { UploadedFileResult } from "@/types/upload.types";
import {
  CLOUDINARY_FOLDER_MAP,
  FolderName,
} from "@/constants/upload.constants";
import {
  validateFolder,
  validateSingleFile,
  validateBatchFiles,
} from "@/validations/upload.validation";
import { generatePublicId } from "@/utils/file.utils";
import { InternalServerError, NotFoundError } from "@/errors";
import { UploadRepository } from "@/repositories/upload.repository";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { logger } from "@/lib/logger";

export class UploadService {
  // ── 1. Upload Single Image ──────────────────────────

  public static async uploadImage(
    file: File | Buffer,
    filename: string,
    folderParam: string,
    adminId?: string,
    req?: Request
  ): Promise<UploadedFileResult> {
    const validFolder = validateFolder(folderParam);
    if (file instanceof File) validateSingleFile(file);

    const targetCloudinaryFolder = CLOUDINARY_FOLDER_MAP[validFolder];
    const publicId = generatePublicId(filename);

    let buffer: Buffer;
    if (file instanceof File) {
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
    } else {
      buffer = file;
    }

    const result = await new Promise<UploadedFileResult>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: targetCloudinaryFolder,
          public_id: publicId,
          resource_type: "image",
          quality: "auto",
          fetch_format: "auto",
          flags: "strip_profile",
          overwrite: true,
        },
        (error, res) => {
          if (error || !res) {
            logger.error("Cloudinary Image Upload Failed", error);
            return reject(new InternalServerError("Failed to upload image to Cloudinary"));
          }

          resolve({
            url: res.secure_url,
            publicId: res.public_id,
            width: res.width || 0,
            height: res.height || 0,
            bytes: res.bytes,
            format: res.format,
            folder: validFolder,
          });
        }
      );
      uploadStream.end(buffer);
    });

    if (req) {
      await UploadRepository.writeActivityLog({
        adminId,
        action: "UPLOAD_IMAGE",
        entity: "CloudinaryImage",
        entityId: result.publicId,
        ipAddress: getClientIP(req),
        userAgent: getUserAgent(req),
        requestMethod: req.method,
        requestUrl: req.originalUrl,
        newData: { url: result.url, folder: validFolder },
      });
    }

    return result;
  }

  // ── 2. Upload Document (PDF) ────────────────────────

  public static async uploadDocument(
    file: File | Buffer,
    filename: string,
    folderParam: string,
    adminId?: string,
    req?: Request
  ): Promise<UploadedFileResult> {
    const validFolder = validateFolder(folderParam);
    if (file instanceof File) validateSingleFile(file);

    const targetCloudinaryFolder = CLOUDINARY_FOLDER_MAP[validFolder];
    const publicId = generatePublicId(filename, "doc");

    let buffer: Buffer;
    if (file instanceof File) {
      const bytes = await file.arrayBuffer();
      buffer = Buffer.from(bytes);
    } else {
      buffer = file;
    }

    const result = await new Promise<UploadedFileResult>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: targetCloudinaryFolder,
          public_id: publicId,
          filename,
          resource_type: "raw", // PDF / documents use raw resource_type
          overwrite: true,
        },
        (error, res) => {
          if (error || !res) {
            logger.error("Cloudinary Document Upload Failed", {
              message: error?.message,
              http_code: error?.http_code,
              publicId,
              folder: targetCloudinaryFolder,
            });
            return reject(new InternalServerError(`Failed to upload document to Cloudinary: ${error?.message ?? "unknown error"}`));
          }

          resolve({
            url: res.secure_url,
            publicId: res.public_id,
            width: 0,
            height: 0,
            bytes: res.bytes,
            format: res.format || "pdf",
            folder: validFolder,
          });
        }
      );
      uploadStream.end(buffer);
    });

    if (req) {
      await UploadRepository.writeActivityLog({
        adminId,
        action: "UPLOAD_DOCUMENT",
        entity: "CloudinaryDocument",
        entityId: result.publicId,
        ipAddress: getClientIP(req),
        userAgent: getUserAgent(req),
        requestMethod: req.method,
        requestUrl: req.originalUrl,
        newData: { url: result.url, folder: validFolder },
      });
    }

    return result;
  }

  // ── 3. Upload Multiple Images ───────────────────────

  public static async uploadImages(
    files: Array<{ file: File | Buffer; filename: string }>,
    folderParam: string,
    adminId?: string,
    req?: Request
  ): Promise<UploadedFileResult[]> {
    const rawFiles = files.map((f) => (f.file instanceof File ? f.file : null)).filter(Boolean) as File[];
    if (rawFiles.length > 0) validateBatchFiles(rawFiles);

    const uploadPromises = files.map(({ file, filename }) =>
      this.uploadImage(file, filename, folderParam, adminId, req)
    );

    return Promise.all(uploadPromises);
  }

  // ── 4. Delete Image / Document ──────────────────────

  public static async deleteImage(
    publicId: string,
    adminId?: string,
    req?: Request
  ): Promise<boolean> {
    if (!publicId) throw new NotFoundError("publicId is required");

    try {
      // Try image first, fallback to raw if not found
      let result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
      });

      if (result.result !== "ok") {
        result = await cloudinary.uploader.destroy(publicId, {
          resource_type: "raw",
          invalidate: true,
        });
      }

      if (req) {
        await UploadRepository.writeActivityLog({
          adminId,
          action: "DELETE_IMAGE",
          entity: "CloudinaryAsset",
          entityId: publicId,
          ipAddress: getClientIP(req),
          userAgent: getUserAgent(req),
          requestMethod: req.method,
          requestUrl: req.originalUrl,
          oldData: { publicId },
        });
      }

      return true;
    } catch (error) {
      logger.error(`Failed to delete Cloudinary asset: ${publicId}`, error);
      throw new InternalServerError("Failed to delete asset from Cloudinary");
    }
  }

  // ── 5. Replace Image ────────────────────────────────

  public static async replaceImage(
    oldPublicId: string,
    newFile: File | Buffer,
    newFilename: string,
    folderParam: string,
    adminId?: string,
    req?: Request
  ): Promise<UploadedFileResult> {
    const isPdf = newFile instanceof File && (newFile.type === "application/pdf" || newFilename.endsWith(".pdf"));

    const newResult = isPdf
      ? await this.uploadDocument(newFile, newFilename, folderParam, adminId, req)
      : await this.uploadImage(newFile, newFilename, folderParam, adminId, req);

    if (oldPublicId) {
      try {
        await this.deleteImage(oldPublicId, adminId, req);
      } catch (error) {
        logger.warn(`Failed to delete replaced old asset (${oldPublicId})`);
      }
    }

    if (req) {
      await UploadRepository.writeActivityLog({
        adminId,
        action: "REPLACE_IMAGE",
        entity: "CloudinaryAsset",
        entityId: newResult.publicId,
        ipAddress: getClientIP(req),
        userAgent: getUserAgent(req),
        requestMethod: req.method,
        requestUrl: req.originalUrl,
        oldData: { oldPublicId },
        newData: { newPublicId: newResult.publicId, url: newResult.url },
      });
    }

    return newResult;
  }
}

