/**
 * Content Response Helper Functions
 *
 * This module contains helper functions for transforming content data
 * to API response format, reducing complexity in route handlers.
 */

import type { ContentType } from '@prisma/client';

/**
 * Content with relations type
 */
export interface ContentWithRelations {
  id: string;
  title: string;
  description: string | null;
  type: ContentType;
  url: string | null;
  coverImage: string | null;
  readingTime: number | null;
  pages: number | null;
  publishedDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string;
  } | null;
  domain: {
    id: string;
    name: string;
  } | null;
  firstCatalogUser: {
    name: string;
    handle: string;
  } | null;
}

/**
 * Content response format
 */
export interface ContentResponse {
  id: string;
  title: string;
  description?: string;
  type: string;
  url?: string;
  author?: { name: string; id?: string };
  domain?: { name: string; id?: string };
  firstCatalogUser?: { name: string; handle: string };
  createdAt: string;
  publishedDate?: string;
}

/**
 * Transforms content with relations to API response format
 * Note: Returns lowercase type to match frontend expectations
 */
export function transformContentToResponse(content: ContentWithRelations): ContentResponse {
  return {
    id: content.id,
    title: content.title,
    ...(content.description && { description: content.description }),
    type: content.type.toLowerCase(), // Lowercase for individual content endpoint
    ...(content.url && { url: content.url }),
    ...(content.author && {
      author: { name: content.author.name, id: content.author.id },
      authorId: content.author.id
    }),
    ...(content.domain && {
      domain: { name: content.domain.name, id: content.domain.id }
    }),
    ...(content.firstCatalogUser && {
      firstCatalogUser: {
        name: content.firstCatalogUser.name,
        handle: content.firstCatalogUser.handle
      }
    }),
    createdAt: content.createdAt.toISOString(),
    ...(content.publishedDate && { publishedDate: content.publishedDate.toISOString() })
  };
}

/**
 * Checks if user has content edit permissions (MAINTAINER or ADMIN)
 */
export function hasContentEditPermission(userRole: string): boolean {
  return userRole === 'MAINTAINER' || userRole === 'ADMIN';
}
