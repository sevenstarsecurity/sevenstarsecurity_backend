import { FolderName } from "../constants/upload.constants";
export interface UploadedFileResult {
    url: string;
    publicId: string;
    width: number;
    height: number;
    bytes: number;
    format: string;
    folder: string;
}
export interface SingleUploadOptions {
    folder: FolderName;
    publicId?: string;
    transformation?: any;
}
export interface ReplaceUploadOptions {
    oldPublicId: string;
    folder: FolderName;
    newFile: File | Buffer;
    filename: string;
}
//# sourceMappingURL=upload.types.d.ts.map