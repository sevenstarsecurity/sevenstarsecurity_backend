import { Request } from "express";
import { UploadedFileResult } from "../types/upload.types";
export declare class UploadService {
    static uploadImage(file: File | Buffer, filename: string, folderParam: string, adminId?: string, req?: Request): Promise<UploadedFileResult>;
    static uploadDocument(file: File | Buffer, filename: string, folderParam: string, adminId?: string, req?: Request): Promise<UploadedFileResult>;
    static uploadImages(files: Array<{
        file: File | Buffer;
        filename: string;
    }>, folderParam: string, adminId?: string, req?: Request): Promise<UploadedFileResult[]>;
    static deleteImage(publicId: string, adminId?: string, req?: Request): Promise<boolean>;
    static replaceImage(oldPublicId: string, newFile: File | Buffer, newFilename: string, folderParam: string, adminId?: string, req?: Request): Promise<UploadedFileResult>;
}
//# sourceMappingURL=upload.service.d.ts.map