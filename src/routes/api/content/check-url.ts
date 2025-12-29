import { json } from '@solidjs/router';

import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import type { ApiResponseError, OptionalAuthRouteHandler } from '~/shared/types/api';

interface CheckUrlResponse {
  exists: boolean;
  content?: {
    id: string;
    title: string;
    url?: string;
    author?: { name: string };
    domain?: { name: string };
  };
}

export const GET: OptionalAuthRouteHandler = async(event) => {
  let urlToCheck: string | null = null;
  const authResult = requireAuth(event);

  // If auth failed, return the error response
  if (authResult instanceof Response) {
    return authResult;
  }

  const { user: _user } = authResult;

  const url = new URL(event.request.url);
  urlToCheck = url.searchParams.get('url');

  if (!urlToCheck) {
    const error: ApiResponseError = {
      error: 'URL parameter is required',
      status: 400,
      timestamp: new Date().toISOString()
    };
    return json(error, { status: 400 });
  }

  // Test database connection first
  await db.$queryRaw`SELECT 1 as test`;

  // Check if content with this URL already exists
  // Note: ISBN search is not implemented yet as the schema doesn't have an isbn field
  const existingContent = await db.content.findFirst({
    where: {
      url: urlToCheck
    },
    include: {
      author: true,
      domain: true
    }
  });

  if (existingContent) {
    const response: CheckUrlResponse = {
      exists: true,
      content: {
        id: existingContent.id,
        title: existingContent.title,
        ...(existingContent.url && { url: existingContent.url }),
        ...(existingContent.author && { author: { name: existingContent.author.name } }),
        ...(existingContent.domain && { domain: { name: existingContent.domain.name } })
      }
    };
    return json(response);
  }

  const response: CheckUrlResponse = {
    exists: false
  };
  return json(response);
};