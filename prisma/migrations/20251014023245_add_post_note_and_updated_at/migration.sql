/*
  Warnings:

  - Added the required column `updatedAt` to the `Post` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "note" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3);

-- Update existing rows to set updatedAt to createdAt value
UPDATE "Post" SET "updatedAt" = "createdAt" WHERE "updatedAt" IS NULL;

-- Make updatedAt NOT NULL after updating existing rows
ALTER TABLE "Post" ALTER COLUMN "updatedAt" SET NOT NULL;
