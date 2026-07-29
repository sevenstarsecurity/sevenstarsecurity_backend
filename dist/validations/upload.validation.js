"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateFolder = validateFolder;
exports.validateSingleFile = validateSingleFile;
exports.validateBatchFiles = validateBatchFiles;
const upload_constants_1 = require("../constants/upload.constants");
const file_utils_1 = require("../utils/file.utils");
const errors_1 = require("../errors");
function validateFolder(folder) {
    if (!folder || !upload_constants_1.SUPPORTED_FOLDERS.includes(folder.toLowerCase())) {
        throw new errors_1.ValidationError(`Invalid folder '${folder}'. Supported folders: ${upload_constants_1.SUPPORTED_FOLDERS.join(", ")}`);
    }
    return folder.toLowerCase();
}
function validateSingleFile(file) {
    if (!file || !(file instanceof File) || file.size === 0) {
        throw new errors_1.ValidationError("File is required and cannot be empty");
    }
    const extension = (0, file_utils_1.getFileExtension)(file.name);
    const isPdf = file.type === "application/pdf" || extension === "pdf";
    const isImage = upload_constants_1.UPLOAD_CONSTANTS.ALLOWED_IMAGE_TYPES.includes(file.type) ||
        upload_constants_1.UPLOAD_CONSTANTS.ALLOWED_IMAGE_EXTENSIONS.includes(extension);
    if (!isPdf && !isImage) {
        throw new errors_1.ValidationError(`Unsupported file format (${file.type || file.name}). Allowed formats: JPG, JPEG, PNG, WEBP, SVG, PDF`);
    }
    if (isPdf && file.size > upload_constants_1.UPLOAD_CONSTANTS.MAX_PDF_SIZE_BYTES) {
        throw new errors_1.AppError("PDF file size exceeds maximum allowed limit of 20 MB", 413);
    }
    if (isImage && file.size > upload_constants_1.UPLOAD_CONSTANTS.MAX_IMAGE_SIZE_BYTES) {
        throw new errors_1.AppError("Image file size exceeds maximum allowed limit of 5 MB", 413);
    }
}
function validateBatchFiles(files) {
    if (!files || files.length === 0) {
        throw new errors_1.ValidationError("At least one file is required for upload");
    }
    if (files.length > upload_constants_1.UPLOAD_CONSTANTS.MAX_BATCH_UPLOAD_COUNT) {
        throw new errors_1.ValidationError(`Batch upload exceeds maximum limit of ${upload_constants_1.UPLOAD_CONSTANTS.MAX_BATCH_UPLOAD_COUNT} images`);
    }
    files.forEach((file) => validateSingleFile(file));
}
//# sourceMappingURL=upload.validation.js.map