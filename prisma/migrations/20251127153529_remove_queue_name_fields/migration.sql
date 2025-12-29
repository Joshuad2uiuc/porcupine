/*
  Warnings:

  - You are about to drop the column `isDefault` on the `Queue` table. All the data in the column will be lost.
  - You are about to drop the column `isPublic` on the `Queue` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Queue` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId]` on the table `Queue` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."Queue_isPublic_createdAt_idx";

-- DropIndex
DROP INDEX "public"."Queue_isPublic_idx";

-- DropIndex
DROP INDEX "public"."Queue_userId_isDefault_idx";

-- DropIndex
DROP INDEX "public"."Queue_userId_name_key";

-- AlterTable
ALTER TABLE "Queue" DROP COLUMN "isDefault",
DROP COLUMN "isPublic",
DROP COLUMN "name";

-- CreateIndex
CREATE UNIQUE INDEX "Queue_userId_key" ON "Queue"("userId");
