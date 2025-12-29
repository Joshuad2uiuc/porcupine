/*
  Warnings:

  - You are about to drop the column `completedAt` on the `LibraryItem` table. All the data in the column will be lost.
  - You are about to drop the column `progress` on the `LibraryItem` table. All the data in the column will be lost.
  - You are about to drop the column `startedAt` on the `LibraryItem` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `LibraryItem` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."LibraryItem_status_idx";

-- DropIndex
DROP INDEX "public"."LibraryItem_userId_completedAt_idx";

-- DropIndex
DROP INDEX "public"."LibraryItem_userId_status_idx";

-- AlterTable
ALTER TABLE "public"."LibraryItem" DROP COLUMN "completedAt",
DROP COLUMN "progress",
DROP COLUMN "startedAt",
DROP COLUMN "status";

-- CreateTable
CREATE TABLE "public"."UserContentStatus" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "status" "public"."ReadingStatus" NOT NULL,
    "progress" INTEGER,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserContentStatus_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserContentStatus_userId_status_idx" ON "public"."UserContentStatus"("userId", "status");

-- CreateIndex
CREATE INDEX "UserContentStatus_contentId_idx" ON "public"."UserContentStatus"("contentId");

-- CreateIndex
CREATE INDEX "UserContentStatus_status_idx" ON "public"."UserContentStatus"("status");

-- CreateIndex
CREATE INDEX "UserContentStatus_userId_completedAt_idx" ON "public"."UserContentStatus"("userId", "completedAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserContentStatus_userId_contentId_key" ON "public"."UserContentStatus"("userId", "contentId");

-- CreateIndex
CREATE INDEX "LibraryItem_userId_idx" ON "public"."LibraryItem"("userId");

-- AddForeignKey
ALTER TABLE "public"."UserContentStatus" ADD CONSTRAINT "UserContentStatus_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserContentStatus" ADD CONSTRAINT "UserContentStatus_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "public"."Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;
