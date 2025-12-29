/**
 * Bulk Content Import
 *
 * Imports content from CSV files or ISBN lists.
 * Supports books and articles from various sources (Libib, Pocket, Instapaper, etc.)
 */

import { json } from '@solidjs/router';

import { badRequest } from '~/lib/apiHelpers';
import { requireAuth } from '~/lib/authHelpers';
import { db } from '~/lib/db';
import { createContent } from '~/lib/services/contentCreation';
import type { AuthenticatedRouteHandler } from '~/shared/types/api';
import type { ParsedArticle, ParsedBook } from '~/shared/utils/csvImport';
import { parseCSV } from '~/shared/utils/csvImport';
import { getSourceContentType, standardizeContent, type StandardizedContent } from '~/shared/utils/importMapping';
import { extractISBNMetadata } from '~/shared/utils/metadataExtractor';
import { validateRequestBody, createValidationErrorResponse } from '~/shared/validation/helpers';
import { importContentSchema } from '~/shared/validation/schemas';

// ============================================================================
// CONSTANTS
// ============================================================================

const RATE_LIMIT_DELAY_MS = 200;

// ============================================================================
// TYPES
// ============================================================================

interface ImportResponse {
  success: boolean;
  source: string;
  contentType: 'book' | 'article';
  totalItems: number;
  imported: number;
  failed: number;
  errors: string[];
  readingListsCreated: string[];
  message: string;
}

interface ParseImportInputResult {
  source: string;
  contentType: 'book' | 'article';
  itemsToProcess: Array<ParsedBook | ParsedArticle>;
  totalItems: number;
  error?: string;
}

// ============================================================================
// INPUT PARSING
// ============================================================================

function parseCSVImportInput(csvContent: string): ParseImportInputResult {
  const parseResult = parseCSV(csvContent);
  const source = parseResult.source;
  const contentType = getSourceContentType(parseResult.source);

  const itemsToProcess = contentType === 'book' ? parseResult.books : parseResult.articles;
  const totalItems = itemsToProcess.length;

  if (totalItems === 0) {
    const itemType = contentType === 'book' ? 'books' : 'articles';
    return {
      source,
      contentType,
      itemsToProcess: [],
      totalItems: 0,
      error: `No valid ${itemType} found in CSV. Please check the format.`
    };
  }

  return { source, contentType, itemsToProcess, totalItems };
}

function parseISBNListInput(isbns: string[]): ParseImportInputResult {
  const itemsToProcess = isbns.map(isbn => ({ isbn, source: 'simple' as const }));

  return {
    source: 'simple',
    contentType: 'book',
    itemsToProcess,
    totalItems: isbns.length
  };
}

function parseImportInput(
  importType: string,
  csvContent: string | null | undefined,
  isbns: string[] | null | undefined
): ParseImportInputResult {
  if (importType === 'csv' && csvContent) {
    return parseCSVImportInput(csvContent);
  }

  if (importType === 'isbn-list' && isbns && Array.isArray(isbns)) {
    return parseISBNListInput(isbns);
  }

  return {
    source: 'unknown',
    contentType: 'book',
    itemsToProcess: [],
    totalItems: 0,
    error: 'Invalid import request. Must provide either ISBNs array or CSV content.'
  };
}

// ============================================================================
// READING LIST TRACKING
// ============================================================================

async function collectReadingLists(
  items: Array<ParsedBook | ParsedArticle>,
  userId: string
): Promise<string[]> {
  const readingListNames = new Set<string>();

  for (const item of items) {
    const standardizedResult = standardizeContent(item, userId);
    if (standardizedResult.success && standardizedResult.data.readingLists) {
      for (const list of standardizedResult.data.readingLists) {
        readingListNames.add(list);
      }
    }
  }

  return [...readingListNames];
}

// ============================================================================
// TYPE CONVERSION HELPERS
// ============================================================================

/**
 * Convert null to undefined for optional fields
 */
function nullToUndef<T>(value: T | null | undefined): T | undefined {
  if (value === null) {
    return; // Returns undefined
  }
  return value;
}

// ============================================================================
// ITEM PROCESSING
// ============================================================================

interface ProcessItemResult {
  success: boolean;
  error?: string;
}

interface EnrichedBookData {
  title: string;
  description?: string | null;
  coverImage?: string | null;
  publisher?: string | null;
  authors?: string[];
  publishedDate?: string | null;
  isbn?: string;
  pages?: number;
  type: string;
  firstCatalogedBy: string;
}

/**
 * Enrich book data with Google Books metadata if ISBN is available
 */
async function enrichBookWithGoogleBooks(standardized: StandardizedContent): Promise<EnrichedBookData> {
  if (!standardized.isbn) {
    return standardized as EnrichedBookData;
  }

  const googleBooksData = await extractISBNMetadata(standardized.isbn);
  if (!googleBooksData) {
    return standardized as EnrichedBookData;
  }

  // Build title with fallbacks - prioritize standardized title, fall back to Google Books
  // standardized.title is required string, but may be empty for fallback
  const googleTitle = googleBooksData.title ?? '';
  const hasStandardizedTitle = standardized.title && standardized.title.trim() !== '';
  const hasGoogleTitle = googleTitle.trim() !== '';
  let title = `Book ${standardized.isbn}`;
  if (hasStandardizedTitle) {
    title = standardized.title;
  } else if (hasGoogleTitle) {
    title = googleTitle;
  }

  // Build authors from Google Books if not in standardized
  const googleAuthors = googleBooksData.author ? [googleBooksData.author] : [];
  const authors = standardized.authors ?? googleAuthors;

  // Build published date from Google Books
  const googlePublishedStr = googleBooksData.publishedDate ?
    String(googleBooksData.publishedDate) :
    null;
  const publishedDate = standardized.publishedDate ?? googlePublishedStr;

  return {
    ...standardized,
    title,
    description: standardized.description ?? googleBooksData.description,
    coverImage: standardized.coverImage ?? googleBooksData.coverImage,
    publisher: standardized.publisher ?? googleBooksData.domainName,
    authors,
    publishedDate
  };
}

async function processBookItem(
  item: ParsedBook,
  userId: string,
  readingLists: string[]
): Promise<ProcessItemResult> {
  const standardizedResult = standardizeContent(item, userId);

  if (!standardizedResult.success) {
    return {
      success: false,
      error: standardizedResult.error.message
    };
  }

  // Enrich metadata from Google Books if ISBN is available
  const enrichedData = await enrichBookWithGoogleBooks(standardizedResult.data);
  const bookTitle = enrichedData.title || `Book ${enrichedData.isbn}`;

  // Use the unified content creation service
  const result = await createContent(
    db,
    {
      title: bookTitle,
      type: 'BOOK',
      description: nullToUndef(enrichedData.description),
      isbn: nullToUndef(enrichedData.isbn),
      coverImage: nullToUndef(enrichedData.coverImage),
      pages: nullToUndef(enrichedData.pages),
      publishedDate: nullToUndef(enrichedData.publishedDate),
      authors: enrichedData.authors,
      domainName: nullToUndef(enrichedData.publisher)
    },
    userId,
    {
      addToLibrary: true,
      readingLists,
      isISBN: true
    }
  );

  if ('error' in result) {
    return {
      success: false,
      error: result.error
    };
  }

  return { success: true };
}

async function processArticleItem(
  item: ParsedArticle,
  userId: string,
  readingLists: string[]
): Promise<ProcessItemResult> {
  const standardizedResult = standardizeContent(item, userId);

  if (!standardizedResult.success) {
    return {
      success: false,
      error: standardizedResult.error.message
    };
  }

  const standardized = standardizedResult.data;

  // Use the unified content creation service
  const result = await createContent(
    db,
    {
      title: standardized.title,
      type: standardized.type.toUpperCase(),
      description: nullToUndef(standardized.description),
      url: nullToUndef(standardized.url),
      coverImage: nullToUndef(standardized.coverImage),
      publishedDate: nullToUndef(standardized.publishedDate),
      authors: standardized.authors,
      domainName: nullToUndef(standardized.domainName)
    },
    userId,
    {
      addToLibrary: false,
      readingLists,
      isISBN: false
    }
  );

  if ('error' in result) {
    return {
      success: false,
      error: result.error
    };
  }

  return { success: true };
}

interface ProcessAllItemsResult {
  imported: number;
  failed: number;
  errors: string[];
}

/**
 * Process a single item based on content type
 */
async function processItem(
  item: ParsedBook | ParsedArticle,
  contentType: 'book' | 'article',
  userId: string,
  readingLists: string[]
): Promise<ProcessItemResult> {
  if (contentType === 'book' && 'isbn' in item) {
    return processBookItem(item, userId, readingLists);
  }
  if (contentType === 'article' && 'url' in item) {
    return processArticleItem(item, userId, readingLists);
  }
  return { success: false, error: 'Unknown content type' };
}

async function processAllItems(
  itemsToProcess: Array<ParsedBook | ParsedArticle>,
  contentType: 'book' | 'article',
  userId: string,
  readingLists: string[]
): Promise<ProcessAllItemsResult> {
  let imported = 0;
  let failed = 0;
  const errors: string[] = [];
  const lastIndex = itemsToProcess.length - 1;

  for (const [index, item] of itemsToProcess.entries()) {
    const result = await processItem(item, contentType, userId, readingLists);
    const itemNumber = index + 1;

    if (result.success) {
      imported += 1;
    } else {
      failed += 1;
      const errorMsg = result.error ?? 'Unknown error';
      errors.push(`Item ${itemNumber}: ${errorMsg}`);
    }

    // Rate limiting - skip delay for last item
    if (index < lastIndex) {
      await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY_MS));
    }
  }

  return { imported, failed, errors };
}

// ============================================================================
// MAIN HANDLER
// ============================================================================

export const POST: AuthenticatedRouteHandler = async(event) => {
  // Get authenticated user
  const authResult = requireAuth(event);
  if (authResult instanceof Response) {
    return authResult;
  }
  const { user } = authResult;

  // Validate request body with Zod schema
  const validationResult = await validateRequestBody(event.request, importContentSchema);
  if (!validationResult.success) {
    return createValidationErrorResponse(validationResult.error);
  }
  const { isbns, csvContent, importType } = validationResult.data;

  // Parse and validate input
  const parseResult = parseImportInput(importType, csvContent, isbns);
  if (parseResult.error) {
    return badRequest(parseResult.error);
  }

  const { source, contentType, itemsToProcess, totalItems } = parseResult;

  // Collect reading lists from items
  const readingLists = await collectReadingLists(itemsToProcess, user.id);

  // Process all items
  const processResult = await processAllItems(itemsToProcess, contentType, user.id, readingLists);

  const itemType = contentType === 'book' ? 'books' : 'articles';
  const response: ImportResponse = {
    success: true,
    source,
    contentType,
    totalItems,
    imported: processResult.imported,
    failed: processResult.failed,
    errors: processResult.errors,
    readingListsCreated: readingLists,
    message: `Import completed. Imported ${processResult.imported} of ${totalItems} ${itemType}.`
  };

  return json(response);
};
