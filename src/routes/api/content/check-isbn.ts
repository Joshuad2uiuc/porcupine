/**
 * ISBN Check Endpoint
 *
 * Checks if a book with the given ISBN exists in the database
 * and whether it's in the current user's library.
 *
 * Used for idempotent bulk imports - allows frontend to skip
 * API calls for books that already exist.
 */

import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';
import { z } from 'zod';

import { badRequest } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';

// ISBN constants
const ISBN_13_LENGTH = 13;

// Validation schema
const checkISBNSchema = z.object({
  isbn: z.string()
    .min(1, 'ISBN is required')
    .transform(val => val.replace(/[\s-]/g, '')) // Clean ISBN
    .refine(
      val => val.length === ISBN_13_LENGTH && /^\d+$/.test(val),
      'ISBN must be 13 digits (ISBN-13 format)'
    ),
});

interface CheckISBNResponse {
  exists: boolean;
  content?: {
    id: string;
    title: string;
    isbn: string | null;
    coverImage: string | null;
  };
  inUserLibrary: boolean;
}

/**
 * POST /api/content/check-isbn
 *
 * Check if a book with the given ISBN exists in the database
 */
export async function POST(event: APIEvent): Promise<Response> {
  // Authenticate user
  const authResult = requireAuth(event);
  if (authResult instanceof Response) {
    return authResult;
  }
  const { user } = authResult;

  // Parse and validate request body
  const body = await event.request.json();

  const parseResult = checkISBNSchema.safeParse(body);
  if (!parseResult.success) {
    return badRequest('Validation failed', {
      errors: parseResult.error.errors,
    });
  }

  const { isbn } = parseResult.data;

  // Find content by ISBN
  const content = await db.content.findFirst({
    where: {
      isbn,
      type: 'BOOK',
    },
    select: {
      id: true,
      title: true,
      isbn: true,
      coverImage: true,
      libraryItems: {
        where: { userId: user.id },
        select: { id: true },
      },
    },
  });

  if (!content) {
    const response: CheckISBNResponse = {
      exists: false,
      inUserLibrary: false,
    };
    return json(response);
  }

  const response: CheckISBNResponse = {
    exists: true,
    content: {
      id: content.id,
      title: content.title,
      isbn: content.isbn,
      coverImage: content.coverImage,
    },
    inUserLibrary: content.libraryItems.length > 0,
  };

  return json(response);
}
