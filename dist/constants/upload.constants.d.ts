export declare const SUPPORTED_FOLDERS: readonly ["clients", "leaders", "executive", "gallery", "branches", "staff", "vigilance", "settings", "documents", "backup"];
export type FolderName = (typeof SUPPORTED_FOLDERS)[number];
export declare const CLOUDINARY_FOLDER_MAP: Record<FolderName, string>;
export declare const UPLOAD_CONSTANTS: {
    readonly MAX_IMAGE_SIZE_BYTES: number;
    readonly MAX_PDF_SIZE_BYTES: number;
    readonly MAX_BATCH_UPLOAD_COUNT: 20;
    readonly ALLOWED_IMAGE_TYPES: readonly ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"];
    readonly ALLOWED_DOC_TYPES: readonly ["application/pdf"];
    readonly ALLOWED_ALL_TYPES: readonly ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml", "application/pdf"];
    readonly ALLOWED_IMAGE_EXTENSIONS: readonly ["jpg", "jpeg", "png", "webp", "svg"];
    readonly ALLOWED_DOC_EXTENSIONS: readonly ["pdf"];
};
//# sourceMappingURL=upload.constants.d.ts.map