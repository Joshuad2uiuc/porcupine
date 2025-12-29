/**
 * Content Catalog API
 *
 * Creates content in the catalog without adding to user's library or creating posts.
 * Used for cataloging content that may be added to library/queues later.
 */

import type { ContentType } from '@prisma/client';
import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { createContent } from '~/lib/services/contentCreation';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { createContentSchema } from '~/shared/validation/schemas';

// Types
interface CatalogResponse {
  content: {
    id: string;
    title: string;
    description?: string;
    type: string;
    url?: string;
    createdAt: string;
    domainId?: string;
    authorId?: string;
  };
  message: string;
}

interface ContentForResponse {
  id: string;
  title: string;
  description?: string | null;
  type: string;
  url?: string | null;
  createdAt: Date;
  domainId?: string | null;
  authorId?: string | null;
}

/**
 * Builds a catalog response from content
 */
function buildCatalogResponse(content: ContentForResponse, message: string): CatalogResponse {
  return {
    content: {
      id: content.id,
      title: content.title,
      type: content.type.toLowerCase(),
      createdAt: content.createdAt.toISOString(),
      ...(content.description && { description: content.description }),
      ...(content.url && { url: content.url }),
      ...(content.domainId && { domainId: content.domainId }),
      ...(content.authorId && { authorId: content.authorId })
    },
    message
  };
}

// Main Handler

export const POST: AuthenticatedRouteHandler = async(event) => {
  // Authenticate user
  const authResult = requireAuth(event);
  if (authResult instanceof Response) {
    return authResult;
  }
  const user = authResult.user;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, createContentSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const contentData = validationResult.data;

  // Use the unified content creation service
  const result = await createContent(
    db,
    {
      title: contentData.title,
      type: contentData.type as ContentType,
      description: contentData.description,
      url: contentData.url,
      isbn: contentData.isbn,
      coverImage: contentData.coverImage,
      publishedDate: contentData.publishedDate,
      readingTime: contentData.readingTime,
      pages: typeof contentData.pages === 'string' ?
        Number.parseInt(contentData.pages, 10) :
        contentData.pages,
      authors: contentData.authors,
      domainName: contentData.domainName
    },
    user.id,
    {
      addToLibrary: false, // Catalog only - don't add to library
      isISBN: contentData.isISBN
    }
  );

  // Handle errors from the service
  if ('error' in result) {
    return json(result, { status: result.status });
  }

  // Build and return response
  const message = result.isNew ? 'Content cataloged successfully' : 'Content already exists in catalog';
  return json(buildCatalogResponse(result.content, message));
};
