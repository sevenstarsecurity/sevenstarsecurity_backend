-- CreateEnum
CREATE TYPE "BackupType" AS ENUM ('MANUAL', 'SCHEDULED');

-- CreateEnum
CREATE TYPE "BackupDestination" AS ENUM ('LOCAL', 'S3', 'FTP');

-- CreateEnum
CREATE TYPE "SettingType" AS ENUM ('STRING', 'NUMBER', 'BOOLEAN', 'JSON');

-- AlterEnum
ALTER TYPE "BackupStatus" ADD VALUE 'RUNNING';

-- AlterTable
ALTER TABLE "backup_configs" ADD COLUMN     "destination" "BackupDestination" NOT NULL DEFAULT 'LOCAL';

-- AlterTable
ALTER TABLE "backup_logs" ADD COLUMN     "backupPath" TEXT,
ADD COLUMN     "destination" "BackupDestination" NOT NULL DEFAULT 'LOCAL',
ADD COLUMN     "frequency" "BackupFrequency",
ADD COLUMN     "type" "BackupType" NOT NULL DEFAULT 'MANUAL';

-- CreateTable
CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "type" "SettingType" NOT NULL DEFAULT 'STRING',
    "description" TEXT,
    "category" TEXT NOT NULL DEFAULT 'general',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");

-- CreateIndex
CREATE INDEX "system_settings_key_idx" ON "system_settings"("key");

-- CreateIndex
CREATE INDEX "system_settings_category_idx" ON "system_settings"("category");

-- CreateIndex
CREATE INDEX "backup_logs_type_idx" ON "backup_logs"("type");
