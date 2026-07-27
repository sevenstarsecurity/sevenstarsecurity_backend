-- AlterTable
ALTER TABLE "admins" ADD COLUMN     "refreshToken" TEXT,
ADD COLUMN     "resetPasswordExpiresAt" TIMESTAMP(3),
ADD COLUMN     "resetPasswordToken" TEXT;
