-- CreateEnum
CREATE TYPE "public"."ContentType" AS ENUM ('ARTICLE', 'BOOK', 'PAPER', 'ESSAY', 'BLOG', 'MAGAZINE', 'NEWSPAPER', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."ActionType" AS ENUM ('QUEUED', 'READ', 'READING', 'WROTE', 'PUBLISHED', 'BOUGHT');

-- CreateEnum
CREATE TYPE "public"."ReadingStatus" AS ENUM ('NONE', 'WANT_TO_READ', 'READING', 'PAUSED', 'PARTIALLY_READ', 'COMPLETED');

-- CreateEnum
CREATE TYPE "public"."DomainType" AS ENUM ('GENERAL', 'BOOK_SELLER', 'BOOK_PLATFORM', 'LIBRARY', 'ACADEMIC');

-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('USER', 'MAINTAINER', 'ADMIN');

-- CreateEnum
CREATE TYPE "public"."DomainStatus" AS ENUM ('PENDING', 'APPROVED', 'DENIED');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "handle" VARCHAR(50) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "public"."UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),
    "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lastFailedLoginAt" TIMESTAMP(3),
    "lockedUntil" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Follow" (
    "id" SERIAL NOT NULL,
    "followerId" TEXT NOT NULL,
    "followingId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Follow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Author" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Author_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Domain" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" "public"."DomainType" NOT NULL DEFAULT 'GENERAL',
    "status" "public"."DomainStatus" NOT NULL DEFAULT 'PENDING',
    "isBlocked" BOOLEAN NOT NULL DEFAULT false,
    "blockedAt" TIMESTAMP(3),
    "blockedBy" TEXT,
    "blockReason" TEXT,

    CONSTRAINT "Domain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DomainAlias" (
    "id" TEXT NOT NULL,
    "domainId" TEXT NOT NULL,
    "alias" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DomainAlias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Content" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(500) NOT NULL,
    "description" TEXT,
    "type" "public"."ContentType" NOT NULL,
    "url" VARCHAR(2048),
    "coverImage" VARCHAR(2048),
    "readingTime" INTEGER,
    "pages" INTEGER,
    "publishedDate" TIMESTAMP(3),
    "authorId" TEXT,
    "domainId" TEXT,
    "firstCatalogedBy" TEXT,
    "parentId" TEXT,
    "order" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Post" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "actionType" "public"."ActionType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Queue" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."QueueItem" (
    "id" SERIAL NOT NULL,
    "queueId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "position" VARCHAR(255) NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QueueItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."LibraryItem" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "status" "public"."ReadingStatus" NOT NULL,
    "progress" INTEGER,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LibraryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."List" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "List_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ListItem" (
    "id" SERIAL NOT NULL,
    "listId" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "position" VARCHAR(255) NOT NULL,
    "addedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PasswordResetToken" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."MagicLinkToken" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),

    CONSTRAINT "MagicLinkToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_handle_key" ON "public"."User"("handle");

-- CreateIndex
CREATE INDEX "User_email_lockedUntil_idx" ON "public"."User"("email", "lockedUntil");

-- CreateIndex
CREATE INDEX "User_deletedAt_idx" ON "public"."User"("deletedAt");

-- CreateIndex
CREATE INDEX "Follow_followerId_idx" ON "public"."Follow"("followerId");

-- CreateIndex
CREATE INDEX "Follow_followingId_idx" ON "public"."Follow"("followingId");

-- CreateIndex
CREATE UNIQUE INDEX "Follow_followerId_followingId_key" ON "public"."Follow"("followerId", "followingId");

-- CreateIndex
CREATE UNIQUE INDEX "Author_name_key" ON "public"."Author"("name");

-- CreateIndex
CREATE INDEX "Author_name_idx" ON "public"."Author"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Domain_name_key" ON "public"."Domain"("name");

-- CreateIndex
CREATE INDEX "Domain_status_idx" ON "public"."Domain"("status");

-- CreateIndex
CREATE INDEX "Domain_type_idx" ON "public"."Domain"("type");

-- CreateIndex
CREATE INDEX "Domain_isBlocked_idx" ON "public"."Domain"("isBlocked");

-- CreateIndex
CREATE INDEX "Domain_isBlocked_blockedAt_idx" ON "public"."Domain"("isBlocked", "blockedAt");

-- CreateIndex
CREATE UNIQUE INDEX "DomainAlias_alias_key" ON "public"."DomainAlias"("alias");

-- CreateIndex
CREATE INDEX "DomainAlias_domainId_idx" ON "public"."DomainAlias"("domainId");

-- CreateIndex
CREATE INDEX "DomainAlias_alias_idx" ON "public"."DomainAlias"("alias");

-- CreateIndex
CREATE INDEX "Content_type_idx" ON "public"."Content"("type");

-- CreateIndex
CREATE INDEX "Content_type_publishedDate_idx" ON "public"."Content"("type", "publishedDate");

-- CreateIndex
CREATE INDEX "Content_type_createdAt_idx" ON "public"."Content"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Content_publishedDate_idx" ON "public"."Content"("publishedDate");

-- CreateIndex
CREATE INDEX "Content_authorId_idx" ON "public"."Content"("authorId");

-- CreateIndex
CREATE INDEX "Content_domainId_idx" ON "public"."Content"("domainId");

-- CreateIndex
CREATE INDEX "Content_firstCatalogedBy_idx" ON "public"."Content"("firstCatalogedBy");

-- CreateIndex
CREATE INDEX "Content_createdAt_idx" ON "public"."Content"("createdAt");

-- CreateIndex
CREATE INDEX "Content_url_idx" ON "public"."Content"("url");

-- CreateIndex
CREATE INDEX "Post_userId_createdAt_idx" ON "public"."Post"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Post_contentId_idx" ON "public"."Post"("contentId");

-- CreateIndex
CREATE INDEX "Post_contentId_actionType_idx" ON "public"."Post"("contentId", "actionType");

-- CreateIndex
CREATE INDEX "Queue_userId_idx" ON "public"."Queue"("userId");

-- CreateIndex
CREATE INDEX "Queue_userId_isDefault_idx" ON "public"."Queue"("userId", "isDefault");

-- CreateIndex
CREATE INDEX "Queue_isPublic_idx" ON "public"."Queue"("isPublic");

-- CreateIndex
CREATE INDEX "Queue_isPublic_createdAt_idx" ON "public"."Queue"("isPublic", "createdAt");

-- CreateIndex
CREATE INDEX "Queue_userId_deletedAt_idx" ON "public"."Queue"("userId", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Queue_userId_name_key" ON "public"."Queue"("userId", "name");

-- CreateIndex
CREATE INDEX "QueueItem_queueId_position_idx" ON "public"."QueueItem"("queueId", "position");

-- CreateIndex
CREATE INDEX "QueueItem_contentId_idx" ON "public"."QueueItem"("contentId");

-- CreateIndex
CREATE UNIQUE INDEX "QueueItem_queueId_contentId_key" ON "public"."QueueItem"("queueId", "contentId");

-- CreateIndex
CREATE INDEX "LibraryItem_userId_status_idx" ON "public"."LibraryItem"("userId", "status");

-- CreateIndex
CREATE INDEX "LibraryItem_contentId_idx" ON "public"."LibraryItem"("contentId");

-- CreateIndex
CREATE INDEX "LibraryItem_status_idx" ON "public"."LibraryItem"("status");

-- CreateIndex
CREATE INDEX "LibraryItem_userId_completedAt_idx" ON "public"."LibraryItem"("userId", "completedAt");

-- CreateIndex
CREATE UNIQUE INDEX "LibraryItem_userId_contentId_key" ON "public"."LibraryItem"("userId", "contentId");

-- CreateIndex
CREATE INDEX "List_userId_idx" ON "public"."List"("userId");

-- CreateIndex
CREATE INDEX "List_userId_isPublic_idx" ON "public"."List"("userId", "isPublic");

-- CreateIndex
CREATE INDEX "List_isPublic_createdAt_idx" ON "public"."List"("isPublic", "createdAt");

-- CreateIndex
CREATE INDEX "List_userId_deletedAt_idx" ON "public"."List"("userId", "deletedAt");

-- CreateIndex
CREATE INDEX "ListItem_listId_position_idx" ON "public"."ListItem"("listId", "position");

-- CreateIndex
CREATE INDEX "ListItem_contentId_idx" ON "public"."ListItem"("contentId");

-- CreateIndex
CREATE UNIQUE INDEX "ListItem_listId_contentId_key" ON "public"."ListItem"("listId", "contentId");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "public"."Session"("userId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "public"."Session"("expiresAt");

-- CreateIndex
CREATE INDEX "Session_userId_expiresAt_idx" ON "public"."Session"("userId", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "public"."PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_tokenHash_idx" ON "public"."PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_email_idx" ON "public"."PasswordResetToken"("email");

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_idx" ON "public"."PasswordResetToken"("userId");

-- CreateIndex
CREATE INDEX "PasswordResetToken_expiresAt_idx" ON "public"."PasswordResetToken"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "MagicLinkToken_tokenHash_key" ON "public"."MagicLinkToken"("tokenHash");

-- CreateIndex
CREATE INDEX "MagicLinkToken_tokenHash_idx" ON "public"."MagicLinkToken"("tokenHash");

-- CreateIndex
CREATE INDEX "MagicLinkToken_email_idx" ON "public"."MagicLinkToken"("email");

-- CreateIndex
CREATE INDEX "MagicLinkToken_expiresAt_idx" ON "public"."MagicLinkToken"("expiresAt");

-- AddForeignKey
ALTER TABLE "public"."Follow" ADD CONSTRAINT "Follow_followerId_fkey" FOREIGN KEY ("followerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Follow" ADD CONSTRAINT "Follow_followingId_fkey" FOREIGN KEY ("followingId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Domain" ADD CONSTRAINT "Domain_blockedBy_fkey" FOREIGN KEY ("blockedBy") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."DomainAlias" ADD CONSTRAINT "DomainAlias_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "public"."Domain"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Content" ADD CONSTRAINT "Content_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."Author"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Content" ADD CONSTRAINT "Content_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "public"."Domain"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Content" ADD CONSTRAINT "Content_firstCatalogedBy_fkey" FOREIGN KEY ("firstCatalogedBy") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Content" ADD CONSTRAINT "Content_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."Content"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Post" ADD CONSTRAINT "Post_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "public"."Content"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Post" ADD CONSTRAINT "Post_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Queue" ADD CONSTRAINT "Queue_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QueueItem" ADD CONSTRAINT "QueueItem_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "public"."Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."QueueItem" ADD CONSTRAINT "QueueItem_queueId_fkey" FOREIGN KEY ("queueId") REFERENCES "public"."Queue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LibraryItem" ADD CONSTRAINT "LibraryItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."LibraryItem" ADD CONSTRAINT "LibraryItem_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "public"."Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."List" ADD CONSTRAINT "List_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ListItem" ADD CONSTRAINT "ListItem_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "public"."Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ListItem" ADD CONSTRAINT "ListItem_listId_fkey" FOREIGN KEY ("listId") REFERENCES "public"."List"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
