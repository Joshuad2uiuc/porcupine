/**
 * Content Service
 *
 * Business logic for content operations, separated from route handlers.
 */

import type { PrismaClient, ContentType, Prisma } from '@prisma/client';

export interface ContentWithRelations {
  id: string
  title: string
  description: string | null
  type: ContentType
  url: string | null
  coverImage: string | null
  readingTime: number | null
  pages: number | null
  publishedDate: Date | null
  createdAt: Date
  updatedAt: Date
  author: {
    id: string
    name: string
  } | null
  domain: {
    id: string
    name: string
  } | null
  firstCatalogUser: {
    name: string
    handle: string
  } | null
}

export interface UpdateContentParams {
  title?: string
  description?: string
  type?: ContentType
  url?: string
  readingTime?: number
  pages?: number
  publishedDate?: string
  authorName?: string
  domainName?: string
}

/**
 * Get content by ID with all relations (excludes soft-deleted content)
 */
export async function getContentById(
  db: PrismaClient,
  contentId: string
): Promise<ContentWithRelations | null> {
  return db.content.findUnique({
    where: { id: contentId, deletedAt: null },
    include: {
      author: true,
      domain: true,
      firstCatalogUser: {
        select: {
          name: true,
          handle: true
          // Explicitly omit passwordHash
        }
      }
    }
  });
}

/**
 * Update content with author and domain creation/lookup
 */

// Helper function to find or create author
async function findOrCreateAuthor(
  db: PrismaClient,
  authorName: string
): Promise<string | null> {
  if (!authorName.trim()) {
    return null;
  }

  let author = await db.author.findFirst({
    where: { name: { equals: authorName.trim(), mode: 'insensitive' } }
  });

  author ??= await db.author.create({
    data: { name: authorName.trim() }
  });

  return author.id;
}

// Helper function to find or create domain
async function findOrCreateDomain(
  db: PrismaClient,
  domainName: string,
  contentType?: ContentType
): Promise<string | null> {
  if (!domainName.trim()) {
    return null;
  }

  let domain = await db.domain.findFirst({
    where: { name: { equals: domainName.trim(), mode: 'insensitive' } }
  });

  domain ??= await db.domain.create({
    data: {
      name: domainName.trim(),
      type: contentType?.toUpperCase() === 'BOOK' ? 'BOOK_SELLER' : 'GENERAL',
      status: 'PENDING',
      isBlocked: false
    }
  });

  return domain.id;
}

// Helper function to prepare update data
function prepareUpdateData(
  params: UpdateContentParams,
  authorId: string | null,
  domainId: string | null
): Prisma.ContentUpdateInput {
  return {
    ...(params.title && { title: params.title.trim() }),
    ...(params.description != null && {
      description: params.description ? params.description.trim() : null
    }),
    ...(params.type && { type: params.type }),
    ...(params.url != null && {
      url: params.url ? params.url.trim() : null
    }),
    ...(params.readingTime != null && {
      readingTime: params.readingTime ? Number(params.readingTime) : null
    }),
    ...(params.pages != null && {
      pages: params.pages ? Number(params.pages) : null
    }),
    ...(params.publishedDate != null && {
      publishedDate: params.publishedDate ? params.publishedDate.trim() : null
    }),
    ...(authorId && { author: { connect: { id: authorId } } }),
    ...(domainId && { domain: { connect: { id: domainId } } })
  };
}

export async function updateContent(
  db: PrismaClient,
  contentId: string,
  params: UpdateContentParams
): Promise<ContentWithRelations | null> {
  // Check if content exists and is not soft-deleted
  const existingContent = await db.content.findUnique({
    where: { id: contentId, deletedAt: null }
  });

  if (!existingContent) {
    return null;
  }

  const authorId = await findOrCreateAuthor(db, params.authorName ?? '');
  const domainId = await findOrCreateDomain(db, params.domainName ?? '', params.type);

  const updateData = prepareUpdateData(params, authorId, domainId);

  return db.content.update({
    where: { id: contentId },
    data: updateData,
    include: {
      author: true,
      domain: true,
      firstCatalogUser: {
        select: {
          name: true,
          handle: true
          // Explicitly omit passwordHash
        }
      }
    }
  });
}

/**
 * Delete content by ID with cascade cleanup
 *
 * IMPORTANT: This is a HYBRID delete strategy, not a pure soft delete:
 * - Content record: Soft deleted (deletedAt timestamp set)
 * - Related records: Hard deleted (permanently removed)
 *
 * This means:
 * ✅ Content metadata is preserved for audit trail
 * ❌ User associations (library items, queue items, etc.) are PERMANENTLY lost
 * ❌ Cannot restore content with its original user associations
 *
 * If you need full restoration capability, consider:
 * - Adding deletedAt to all relation tables, OR
 * - Using full hard delete with no restoration, OR
 * - Implementing a separate archive system
 *
 * Current behavior matches: "Delete content but keep record for analytics/audit"
 */
export async function deleteContent(
  db: PrismaClient,
  contentId: string
): Promise<boolean> {
  // Check if content exists first
  const existingContent = await db.content.findUnique({
    where: { id: contentId }
  });

  if (!existingContent) {
    return false;
  }

  // Perform hybrid delete with cascade cleanup in a transaction
  await db.$transaction(async(prisma) => {
    // HARD DELETE related records (cannot be restored)
    await prisma.libraryItem.deleteMany({
      where: { contentId }
    });

    await prisma.queueItem.deleteMany({
      where: { contentId }
    });

    await prisma.listItem.deleteMany({
      where: { contentId }
    });

    await prisma.post.deleteMany({
      where: { contentId }
    });

    await prisma.userContentStatus.deleteMany({
      where: { contentId }
    });

    // SOFT DELETE content (preserves metadata for audit trail)
    await prisma.content.update({
      where: { id: contentId },
      data: { deletedAt: new Date() }
    });
  });

  return true;
}

/**
 * Check if non-deleted content with given URL already exists
 */
export async function checkContentExistsByUrl(
  db: PrismaClient,
  url: string
): Promise<{ id: string } | null> {
  return db.content.findFirst({
    where: { url, deletedAt: null },
    select: { id: true }
  });
}

