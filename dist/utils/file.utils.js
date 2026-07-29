"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFileExtension = getFileExtension;
exports.isValidMimeType = isValidMimeType;
exports.isValidFileSize = isValidFileSize;
exports.generatePublicId = generatePublicId;
exports.calculateFileSizeMB = calculateFileSizeMB;
const upload_constants_1 = require("../constants/upload.constants");
function getFileExtension(filename) {
    if (!filename || !filename.includes("."))
        return "";
    return filename.split(".").pop()?.toLowerCase() || "";
}
function isValidMimeType(mimeType) {
    return upload_constants_1.UPLOAD_CONSTANTS.ALLOWED_ALL_TYPES.includes(mimeType);
}
function isValidFileSize(sizeInBytes, isPdf = false) {
    const maxSize = isPdf ? upload_constants_1.UPLOAD_CONSTANTS.MAX_PDF_SIZE_BYTES : upload_constants_1.UPLOAD_CONSTANTS.MAX_IMAGE_SIZE_BYTES;
    return sizeInBytes > 0 && sizeInBytes <= maxSize;
}
function generatePublicId(originalFilename, prefix = "img") {
    const extension = getFileExtension(originalFilename);
    const nameWithoutExt = originalFilename.substring(0, originalFilename.lastIndexOf(".")) || originalFilename;
    const sanitized = nameWithoutExt.toLowerCase().replace(/[^\w-]/g, "-").replace(/-+/g, "-");
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    return `${prefix}_${sanitized}_${timestamp}_${randomStr}`;
}
function calculateFileSizeMB(sizeInBytes) {
    return Number((sizeInBytes / (1024 * 1024)).toFixed(2));
}
//# sourceMappingURL=file.utils.js.map