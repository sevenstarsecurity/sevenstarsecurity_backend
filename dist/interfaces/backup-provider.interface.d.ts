export interface BackupResult {
    success: boolean;
    fileUrl?: string;
    backupPath?: string | null;
    sizeBytes?: bigint;
    errorMessage?: string;
}
export interface IBackupProvider {
    readonly name: string;
    execute(backupId: string): Promise<BackupResult>;
    validate(): Promise<boolean>;
}
export declare class LocalBackupProvider implements IBackupProvider {
    readonly name = "local";
    execute(_backupId: string): Promise<BackupResult>;
    validate(): Promise<boolean>;
}
export declare class S3BackupProvider implements IBackupProvider {
    readonly name = "s3";
    execute(_backupId: string): Promise<BackupResult>;
    validate(): Promise<boolean>;
}
export declare class FTPBackupProvider implements IBackupProvider {
    readonly name = "ftp";
    execute(_backupId: string): Promise<BackupResult>;
    validate(): Promise<boolean>;
}
export declare function getBackupProvider(destination: string): IBackupProvider;
//# sourceMappingURL=backup-provider.interface.d.ts.map