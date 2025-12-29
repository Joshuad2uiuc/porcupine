// Import mapping utilities for different sources
import type { Result } from '../types/utility';

import type { CsvSource, ParsedBook, ParsedArticle } from './csvImport';

export type ContentType = 'BOOK' | 'ARTICLE' | 'PAPER';
export type ActionType = 'read' | 'reading' | 'queued' | 'wrote' | 'published' | 'bought' | 'catalog';

/**
 * Determine if a source imports books or articles
 */
export function getSourceContentType(source: CsvSource): 'book' | 'article' {
  switch (source) {
    case 'libib':
    case 'goodreads':
      return 'book';
    case 'instapaper':
    case 'pocket': // Future implementation
      return 'article';
    case 'simple':
      return 'book'; // Assume simple CSV is for books unless specified otherwise
    default:
      return 'book'; // Default to book for unknown sources
  }
}

/**
 * Map source-specific statuses to our action types
 */
export function mapSourceStatusToAction(source: CsvSource, status?: string): ActionType {
  if (!status) {return 'catalog';} // Default to catalog if no status

  const normalizedStatus = status.toLowerCase().trim();

  switch (source) {
    case 'instapaper':
    case 'pocket': // Future implementation
      switch (normalizedStatus) {
        case 'unread':
          return 'queued';
        case 'archive':
          return 'read';
        default:
          return 'queued';
      }

    case 'goodreads':
      switch (normalizedStatus) {
        case 'to-read':
        case 'want to read':
          return 'queued';
        case 'currently-reading':
        case 'reading':
          return 'reading';
        case 'read':
          return 'read';
        default:
          return 'catalog';
      }

    case 'libib':
    case 'simple':
    default:
      // For book sources without specific status, default to catalog
      return 'catalog';
  }
}

/**
 * Convert timestamp formats to ISO date strings
 */
export function parseSourceTimestamp(source: CsvSource, timestamp?: string): string | null {
  if (!timestamp) {return null;}

  switch (source) {
    case 'instapaper': {
      // Instapaper uses Unix timestamps
      const unixTime = Number.parseInt(timestamp);
      if (!Number.isNaN(unixTime)) {
        return new Date(unixTime * 1000).toISOString();
      }
      break;
    }

    case 'pocket': {
      // Pocket may also use Unix timestamps
      const pocketUnixTime = Number.parseInt(timestamp);
      if (!Number.isNaN(pocketUnixTime)) {
        return new Date(pocketUnixTime * 1000).toISOString();
      }
      break;
    }
  }

  // Try standard date parsing
  const date = new Date(timestamp);
  if (!Number.isNaN(date.getTime())) {
    return date.toISOString();
  }

  return null;
}

/**
 * Extract reading list names from source-specific data
 */
export function extractReadingListNames(source: CsvSource, data: ParsedBook | ParsedArticle): string[] {
  const lists: string[] = [];

  switch (source) {
    case 'instapaper':
      // Always add to single Instapaper list - let users organize manually later
      lists.push('Instapaper');
      break;

    case 'libib':
      // Always add to single LibIB list - let users organize manually later
      lists.push('LibIB');
      break;

    case 'pocket':
      // Pocket uses tags which could be treated as lists
      if ('tags' in data && data.tags) {
        lists.push(...data.tags);
      }
      break;

    case 'goodreads':
      // Goodreads has custom bookshelves
      if ('tags' in data && data.tags) {
        // Filter out default Goodreads shelves
        const defaultShelves = ['to-read', 'currently-reading', 'read', 'want to read', 'reading'];
        lists.push(...data.tags.filter(tag => !defaultShelves.includes(tag.toLowerCase())));
      }
      break;
  }

  return lists;
}

/**
 * Determine content type from article URL or metadata
 */
export function inferContentTypeFromUrl(_url: string): ContentType {
  // Default to article for web content
  return 'ARTICLE';
}

/**
 * Create standardized content data for database insertion
 */
export interface StandardizedContent {
  // Common fields
  title: string;
  description?: string;
  type: ContentType;
  firstCatalogedBy: string;

  // Book-specific fields
  isbn?: string;
  authors?: string[];
  publishedDate?: string; // String from CSV, will be converted to Date in API
  pages?: number;
  publisher?: string;
  coverImage?: string;

  // Article-specific fields
  url?: string;
  domainName?: string;

  // Metadata
  actionType?: ActionType;
  readingLists?: string[];
  importedAt?: string;
  sourceMetadata?: Record<string, unknown>;
}

/**
 * Convert parsed content to standardized format
 */
export function standardizeContent(
  data: ParsedBook | ParsedArticle,
  userId: string,
  metadata?: Record<string, unknown>
): Result<StandardizedContent, Error> {
  const source = data.source;
  const contentType = getSourceContentType(source);
  const readingLists = extractReadingListNames(source, data);

  if (contentType === 'book' && 'isbn' in data) {
    // Handle book content
    const actionType = mapSourceStatusToAction(source);

    return {
      success: true,
      data: {
        title: data.title ?? `Book ${data.isbn}`,
        description: data.description,
        type: 'BOOK',
        isbn: data.isbn,
        authors: data.authors,
        publishedDate: data.publishedDate,
        publisher: data.publisher,
        coverImage: data.coverImage,
        firstCatalogedBy: userId,
        actionType,
        readingLists,
        importedAt: new Date().toISOString(),
        sourceMetadata: {
          source,
          originalData: data,
          ...metadata
        }
      }
    };
  } else if (contentType === 'article' && 'url' in data) {
    // Handle article content
    const actionType = mapSourceStatusToAction(source, data.folder);
    const inferredType = inferContentTypeFromUrl(data.url);

    // Extract domain name from URL
    const domainName = new URL(data.url).hostname.toLowerCase().replace(/^www\./, '');

    return {
      success: true,
      data: {
        title: data.title ?? data.url,
        description: data.description,
        type: inferredType,
        url: data.url,
        domainName,
        firstCatalogedBy: userId,
        actionType,
        readingLists,
        ...(() => {
          const importedAt = parseSourceTimestamp(source, data.timestamp);
          return importedAt ? { importedAt } : {};
        })(),
        sourceMetadata: {
          source,
          folder: data.folder,
          tags: data.tags,
          originalData: data,
          ...metadata
        }
      }
    };
  }

  return {
    success: false,
    error: new Error(`Unable to standardize content from source: ${source}`)
  };
}