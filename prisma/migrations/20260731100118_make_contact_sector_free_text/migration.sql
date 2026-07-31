-- AlterTable
ALTER TABLE "contact_submissions" ALTER COLUMN "sector" TYPE TEXT USING "sector"::text;

-- DropEnum
DROP TYPE "ContactSector";
