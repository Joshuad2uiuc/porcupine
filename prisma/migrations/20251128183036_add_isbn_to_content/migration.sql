-- AlterTable
ALTER TABLE "Content" ADD COLUMN     "isbn" VARCHAR(13);

-- CreateIndex
CREATE INDEX "Content_isbn_idx" ON "Content"("isbn");
