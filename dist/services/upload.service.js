"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const cloudinary_1 = __importDefault(require("../lib/cloudinary"));
const upload_constants_1 = require("../constants/upload.constants");
const upload_validation_1 = require("../validations/upload.validation");
const file_utils_1 = require("../utils/file.utils");
const errors_1 = require("../errors");
const upload_repository_1 = require("../repositories/upload.repository");
const security_utils_1 = require("../helpers/security-utils");
const logger_1 = require("../lib/logger");
class UploadService {
    // ── 1. Upload Single Image ──────────────────────────
    static async uploadImage(file, filename, folderParam, adminId, req) {
        const validFolder = (0, upload_validation_1.validateFolder)(folderParam);
        if (file instanceof File)
            (0, upload_validation_1.validateSingleFile)(file);
        const targetCloudinaryFolder = upload_constants_1.CLOUDINARY_FOLDER_MAP[validFolder];
        const publicId = (0, file_utils_1.generatePublicId)(filename);
        let buffer;
        if (file instanceof File) {
            const bytes = await file.arrayBuffer();
            buffer = Buffer.from(bytes);
        }
        else {
            buffer = file;
        }
        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary_1.default.uploader.upload_stream({
                folder: targetCloudinaryFolder,
                public_id: publicId,
                resource_type: "image",
                quality: "auto",
                fetch_format: "auto",
                flags: "strip_profile",
                overwrite: true,
            }, (error, res) => {
                if (error || !res) {
                    logger_1.logger.error("Cloudinary Image Upload Failed", error);
                    return reject(new errors_1.InternalServerError("Failed to upload image to Cloudinary"));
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
            });
            uploadStream.end(buffer);
        });
        if (req) {
            await upload_repository_1.UploadRepository.writeActivityLog({
                adminId,
                action: "UPLOAD_IMAGE",
                entity: "CloudinaryImage",
                entityId: result.publicId,
                ipAddress: (0, security_utils_1.getClientIP)(req),
                userAgent: (0, security_utils_1.getUserAgent)(req),
                requestMethod: req.method,
                requestUrl: req.originalUrl,
                newData: { url: result.url, folder: validFolder },
            });
        }
        return result;
    }
    // ── 2. Upload Document (PDF) ────────────────────────
    static async uploadDocument(file, filename, folderParam, adminId, req) {
        const validFolder = (0, upload_validation_1.validateFolder)(folderParam);
        if (file instanceof File)
            (0, upload_validation_1.validateSingleFile)(file);
        const targetCloudinaryFolder = upload_constants_1.CLOUDINARY_FOLDER_MAP[validFolder];
        const publicId = (0, file_utils_1.generatePublicId)(filename, "doc");
        let buffer;
        if (file instanceof File) {
            const bytes = await file.arrayBuffer();
            buffer = Buffer.from(bytes);
        }
        else {
            buffer = file;
        }
        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary_1.default.uploader.upload_stream({
                folder: targetCloudinaryFolder,
                public_id: publicId,
                filename,
                resource_type: "raw", // PDF / documents use raw resource_type
                overwrite: true,
            }, (error, res) => {
                if (error || !res) {
                    logger_1.logger.error("Cloudinary Document Upload Failed", {
                        message: error?.message,
                        http_code: error?.http_code,
                        publicId,
                        folder: targetCloudinaryFolder,
                    });
                    return reject(new errors_1.InternalServerError(`Failed to upload document to Cloudinary: ${error?.message ?? "unknown error"}`));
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
            });
            uploadStream.end(buffer);
        });
        if (req) {
            await upload_repository_1.UploadRepository.writeActivityLog({
                adminId,
                action: "UPLOAD_DOCUMENT",
                entity: "CloudinaryDocument",
                entityId: result.publicId,
                ipAddress: (0, security_utils_1.getClientIP)(req),
                userAgent: (0, security_utils_1.getUserAgent)(req),
                requestMethod: req.method,
                requestUrl: req.originalUrl,
                newData: { url: result.url, folder: validFolder },
            });
        }
        return result;
    }
    // ── 3. Upload Multiple Images ───────────────────────
    static async uploadImages(files, folderParam, adminId, req) {
        const rawFiles = files.map((f) => (f.file instanceof File ? f.file : null)).filter(Boolean);
        if (rawFiles.length > 0)
            (0, upload_validation_1.validateBatchFiles)(rawFiles);
        const uploadPromises = files.map(({ file, filename }) => this.uploadImage(file, filename, folderParam, adminId, req));
        return Promise.all(uploadPromises);
    }
    // ── 4. Delete Image / Document ──────────────────────
    static async deleteImage(publicId, adminId, req) {
        if (!publicId)
            throw new errors_1.NotFoundError("publicId is required");
        try {
            // Try image first, fallback to raw if not found
            let result = await cloudinary_1.default.uploader.destroy(publicId, {
                resource_type: "image",
                invalidate: true,
            });
            if (result.result !== "ok") {
                result = await cloudinary_1.default.uploader.destroy(publicId, {
                    resource_type: "raw",
                    invalidate: true,
                });
            }
            if (req) {
                await upload_repository_1.UploadRepository.writeActivityLog({
                    adminId,
                    action: "DELETE_IMAGE",
                    entity: "CloudinaryAsset",
                    entityId: publicId,
                    ipAddress: (0, security_utils_1.getClientIP)(req),
                    userAgent: (0, security_utils_1.getUserAgent)(req),
                    requestMethod: req.method,
                    requestUrl: req.originalUrl,
                    oldData: { publicId },
                });
            }
            return true;
        }
        catch (error) {
            logger_1.logger.error(`Failed to delete Cloudinary asset: ${publicId}`, error);
            throw new errors_1.InternalServerError("Failed to delete asset from Cloudinary");
        }
    }
    // ── 5. Replace Image ────────────────────────────────
    static async replaceImage(oldPublicId, newFile, newFilename, folderParam, adminId, req) {
        const isPdf = newFile instanceof File && (newFile.type === "application/pdf" || newFilename.endsWith(".pdf"));
        const newResult = isPdf
            ? await this.uploadDocument(newFile, newFilename, folderParam, adminId, req)
            : await this.uploadImage(newFile, newFilename, folderParam, adminId, req);
        if (oldPublicId) {
            try {
                await this.deleteImage(oldPublicId, adminId, req);
            }
            catch (error) {
                logger_1.logger.warn(`Failed to delete replaced old asset (${oldPublicId})`);
            }
        }
        if (req) {
            await upload_repository_1.UploadRepository.writeActivityLog({
                adminId,
                action: "REPLACE_IMAGE",
                entity: "CloudinaryAsset",
                entityId: newResult.publicId,
                ipAddress: (0, security_utils_1.getClientIP)(req),
                userAgent: (0, security_utils_1.getUserAgent)(req),
                requestMethod: req.method,
                requestUrl: req.originalUrl,
                oldData: { oldPublicId },
                newData: { newPublicId: newResult.publicId, url: newResult.url },
            });
        }
        return newResult;
    }
}
exports.UploadService = UploadService;
//# sourceMappingURL=upload.service.js.map