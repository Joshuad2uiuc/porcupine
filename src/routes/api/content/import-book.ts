/**
 * Single Book Import Endpoint
 *
 * Imports a single book by ISBN using Google Books API.
 * Creates Content record, adds to user's library, and optionally
 * adds to a reading list.
 *
 * Used for idempotent bulk imports - frontend calls this endpoint
 * for each book that doesn't already exist in the database.
 */

import { json } from '@solidjs/router';
import type { APIEvent } from '@solidjs/start/server';
import { z } from 'zod';

import { badRequest } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { createContent } from '~/lib/services/contentCreation';
import { fetchBookDataFromGoogleBooks } from '~/shared/utils/googleBooksApi';

// Constants
const ISBN_13_LENGTH = 13;
const DEFAULT_LIST_NAME = 'Libib';
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NOT_FOUND: 404
} as const;

// Validation schema
const importBookSchema = z.object({
  isbn: z.string()
    .min(1, 'ISBN is required')
    .transform(val => val.replace(/[\s-]/g, ''))
    .refine(
      val => val.length === ISBN_13_LENGTH && /^\d+$/.test(val),
      'ISBN must be 13 digits (ISBN-13 format)'
    ),
  // Optional CSV data (used as fallback if Google Books fails)
  title: z.string().optional(),
  authors: z.array(z.string()).optional(),
  publisher: z.string().optional(),
  description: z.string().optional(),
  publishDate: z.string().optional(),
  // Reading list to add to
  listName: z.string().optional().default(DEFAULT_LIST_NAME),
});

interface ImportBookResponse {
  success: boolean;
  content?: {
    id: string;
    title: string;
    isbn: string | null;
    coverImage: string | null;
  };
  source?: 'google_books' | 'csv_only';
  error?: string;
}

interface BookContentData {
  title: string;
  description: string | null;
  coverImage: string | null;
  pages: number | null;
  publishedDate: Date | null;
  authorName: string | null;
  publisherName: string | null;
}

type BookDataResult =
  | { success: true; data: BookContentData; source: 'google_books' | 'csv_only' }
  | { success: false; error: string };

/**
 * Convert null to undefined for optional fields
 */
function nullToUndef<T>(value: T | null): T | undefined {
  if (value === null) {
    return; // Returns undefined
  }
  return value;
}

/**
 * Build content data from Google Books or fallback to CSV
 */
async function buildBookContentData(
  isbn: string,
  csvData: { title?: string; authors?: string[]; publisher?: string; description?: string; publishDate?: string }
): Promise<BookDataResult> {
  const googleResult = await fetchBookDataFromGoogleBooks(isbn);

  if (googleResult.success) {
    const googleData = googleResult.data;
    return {
      success: true,
      data: {
        title: googleData.title,
        description: googleData.description ?? null,
        coverImage: googleData.coverImage ?? null,
        pages: googleData.pageCount ?? null,
        publishedDate: googleData.publishedDate ?? null,
        authorName: googleData.authors?.[0] ?? null,
        publisherName: googleData.publisher ?? null
      },
      source: 'google_books'
    };
  }

  // Fallback to CSV data
  if (!csvData.title) {
    return {
      success: false,
      error: 'Book not found in Google Books and no title provided in CSV'
    };
  }

  return {
    success: true,
    data: {
      title: csvData.title,
      description: csvData.description ?? null,
      coverImage: null,
      pages: null,
      publishedDate: csvData.publishDate ? new Date(csvData.publishDate) : null,
      authorName: csvData.authors?.[0] ?? null,
      publisherName: csvData.publisher ?? null
    },
    source: 'csv_only'
  };
}

/**
 * POST /api/content/import-book
 *
 * Import a single book by ISBN using Google Books API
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
  const parseResult = importBookSchema.safeParse(body);
  if (!parseResult.success) {
    return badRequest('Validation failed', {
      errors: parseResult.error.errors
    });
  }

  const { isbn, title, authors, publisher, description, publishDate, listName } = parseResult.data;

  // Get book data from Google Books or CSV fallback
  const bookDataResult = await buildBookContentData(isbn, { title, authors, publisher, description, publishDate });

  if (!bookDataResult.success) {
    const response: ImportBookResponse = { success: false, error: bookDataResult.error };
    return json(response, { status: HTTP_STATUS.NOT_FOUND });
  }

  const { data: contentData, source } = bookDataResult;

  // Use the unified content creation service
  const authorsList = contentData.authorName ? [contentData.authorName] : [];
  const result = await createContent(
    db,
    {
      title: contentData.title,
      type: 'BOOK',
      description: nullToUndef(contentData.description),
      isbn,
      coverImage: nullToUndef(contentData.coverImage),
      pages: nullToUndef(contentData.pages),
      publishedDate: nullToUndef(contentData.publishedDate),
      authors: authorsList.length > 0 ? authorsList : [],
      domainName: nullToUndef(contentData.publisherName)
    },
    user.id,
    {
      addToLibrary: true,
      readingLists: [listName],
      isISBN: true
    }
  );

  // Handle errors from the service
  if ('error' in result) {
    return json(result, { status: result.status });
  }

  // Build response
  const response: ImportBookResponse = {
    success: true,
    content: {
      id: result.content.id,
      title: result.content.title,
      isbn: result.content.isbn,
      coverImage: result.content.coverImage
    },
    source
  };

  const statusCode = result.isNew ? HTTP_STATUS.CREATED : HTTP_STATUS.OK;
  return json(response, { status: statusCode });
}
