-- AlterTable: Add unique constraint to isbn column
-- Note: This allows multiple NULL values (PostgreSQL behavior)
-- Drop the existing index first (unique constraint will create its own index)
DROP INDEX IF EXISTS "Content_isbn_idx";

-- CreateIndex: Add unique constraint
CREATE UNIQUE INDEX "Content_isbn_key" ON "Content"("isbn");
