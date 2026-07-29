"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FTPBackupProvider = exports.S3BackupProvider = exports.LocalBackupProvider = void 0;
exports.getBackupProvider = getBackupProvider;
class LocalBackupProvider {
    name = "local";
    async execute(_backupId) {
        return {
            success: true,
            backupPath: null,
        };
    }
    async validate() {
        return true;
    }
}
exports.LocalBackupProvider = LocalBackupProvider;
class S3BackupProvider {
    name = "s3";
    async execute(_backupId) {
        return {
            success: false,
            errorMessage: "S3 backup provider not yet implemented",
        };
    }
    async validate() {
        return true;
    }
}
exports.S3BackupProvider = S3BackupProvider;
class FTPBackupProvider {
    name = "ftp";
    async execute(_backupId) {
        return {
            success: false,
            errorMessage: "FTP backup provider not yet implemented",
        };
    }
    async validate() {
        return true;
    }
}
exports.FTPBackupProvider = FTPBackupProvider;
function getBackupProvider(destination) {
    switch (destination) {
        case "S3":
            return new S3BackupProvider();
        case "FTP":
            return new FTPBackupProvider();
        case "LOCAL":
        default:
            return new LocalBackupProvider();
    }
}
//# sourceMappingURL=backup-provider.interface.js.map