/*
  Warnings:

  - Made the column `branchId` on table `User` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "BranchType" AS ENUM ('SYSTEM', 'OPERATIONAL');

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_branchId_fkey";

-- AlterTable
ALTER TABLE "Branch" ADD COLUMN     "type" "BranchType" NOT NULL DEFAULT 'OPERATIONAL';

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "branchId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_branchId_fkey" FOREIGN KEY ("branchId") REFERENCES "Branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
