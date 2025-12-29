-- AlterEnum: Remove WANT_TO_READ from ReadingStatus enum
-- First, update any existing WANT_TO_READ statuses to NONE
UPDATE "UserContentStatus" SET status = 'NONE' WHERE status = 'WANT_TO_READ';

-- Then remove the enum value
ALTER TYPE "ReadingStatus" RENAME TO "ReadingStatus_old";
CREATE TYPE "ReadingStatus" AS ENUM ('NONE', 'READING', 'PAUSED', 'PARTIALLY_READ', 'COMPLETED');
ALTER TABLE "UserContentStatus" ALTER COLUMN "status" TYPE "ReadingStatus" USING ("status"::text::"ReadingStatus");
DROP TYPE "ReadingStatus_old";

