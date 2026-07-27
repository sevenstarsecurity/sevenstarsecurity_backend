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

export class LocalBackupProvider implements IBackupProvider {
  public readonly name = "local";

  public async execute(_backupId: string): Promise<BackupResult> {
    return {
      success: true,
      backupPath: null,
    };
  }

  public async validate(): Promise<boolean> {
    return true;
  }
}

export class S3BackupProvider implements IBackupProvider {
  public readonly name = "s3";

  public async execute(_backupId: string): Promise<BackupResult> {
    return {
      success: false,
      errorMessage: "S3 backup provider not yet implemented",
    };
  }

  public async validate(): Promise<boolean> {
    return true;
  }
}

export class FTPBackupProvider implements IBackupProvider {
  public readonly name = "ftp";

  public async execute(_backupId: string): Promise<BackupResult> {
    return {
      success: false,
      errorMessage: "FTP backup provider not yet implemented",
    };
  }

  public async validate(): Promise<boolean> {
    return true;
  }
}

export function getBackupProvider(destination: string): IBackupProvider {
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
