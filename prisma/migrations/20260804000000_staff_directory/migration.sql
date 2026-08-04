-- CreateTable
CREATE TABLE "staff" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "cloudinaryId" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "staff_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "staff_displayOrder_idx" ON "staff"("displayOrder");

-- CreateIndex
CREATE INDEX "staff_isActive_idx" ON "staff"("isActive");

-- DropForeignKey
ALTER TABLE "branch_staff" DROP CONSTRAINT "branch_staff_branchId_fkey";

-- DropIndex
DROP INDEX "branch_staff_branchId_idx";

-- DropIndex
DROP INDEX "branch_staff_displayOrder_idx";

-- DropTable
DROP TABLE "branch_staff";
