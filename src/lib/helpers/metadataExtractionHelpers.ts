/**
 * Metadata Extraction Helper Functions
 *
 * This module contains helper functions for metadata extraction
 * to reduce complexity and improve maintainability.
 */

import type { Result } from '~/shared/types/utility';

/**
 * Google Books API result structure
 */
export interface GoogleBooksResult {
  title: string | null;
  description: string | null;
  coverImage: string | null;
  publishedDate: string | null;
  author: string | null;
  authors: string[] | null;
  publisher: string | null;
  pages: number | null;
  isbn: string;
  categories: string[] | null;
  language: string | null;
}

/**
 * Strips HTML tags and decodes HTML entities from text
 */
export function stripHtml(html: string): string {
  if (!html) {return '';}
  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&[^;]+;/g, ' ') // Replace HTML entities with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Extracts ISBN from input (URL or plain ISBN)
 */
export function extractISBN(input: string): string | null {
  // Remove spaces, hyphens, but keep digits and X
  const cleanInput = input.replace(/[\s-]/g, '').toUpperCase();

  // ISBN-13 pattern (13 digits)
  const isbn13Match = cleanInput.match(/^(\d{13})$/);
  if (isbn13Match) {
    return isbn13Match[1] ?? null;
  }

  // ISBN-10 pattern (9 digits + checksum digit or X)
  const isbn10Match = cleanInput.match(/^(\d{9}[\dX])$/);
  if (isbn10Match) {
    return isbn10Match[1] ?? null;
  }

  return null;
}

/**
 * Safely parses a URL without throwing
 */
function safeParseURL(urlString: string): URL | null {
  // Pre-validate URL format
  const urlPattern = /^https?:\/\/.+/i;
  if (!urlPattern.test(urlString)) {
    return null;
  }

  // Create URL object - errors handled by caller
  return new URL(urlString);
}

/**
 * Validates URL and returns Result type
 */
export function validateUrl(url: string): Result<URL, Error> {
  // Basic validation first
  const isInvalidUrl = !url || typeof url !== 'string';
  if (isInvalidUrl || url.trim() === '') {
    return {
      success: false,
      error: new Error('URL is required')
    };
  }

  const trimmedUrl = url.trim();
  const parsedUrl = safeParseURL(trimmedUrl);

  if (!parsedUrl) {
    return {
      success: false,
      error: new Error('Invalid URL format')
    };
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return {
      success: false,
      error: new Error('Only HTTP and HTTPS URLs are supported')
    };
  }

  return {
    success: true,
    data: parsedUrl
  };
}

/**
 * Fetches search results from Google Books API
 */
async function fetchGoogleBooksSearch(isbn: string): Promise<{ selfLink?: string } | null> {
  let searchUrl = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`;
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    searchUrl += `&key=${process.env.GOOGLE_BOOKS_API_KEY}`;
  }

  const searchResponse = await fetch(searchUrl, {
    headers: {
      'User-Agent': 'Porcupine-Web/1.0'
    }
  });

  if (!searchResponse.ok) {
    return null;
  }

  const searchData = await searchResponse.json();

  if (!searchData.items || searchData.items.length === 0) {
    return null;
  }

  return searchData.items[0];
}

/**
 * Fetches detailed book data from Google Books API
 */
async function fetchGoogleBooksDetail(selfLink: string): Promise<{ volumeInfo?: unknown } | null> {
  let detailUrl = selfLink;
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    detailUrl += `?key=${process.env.GOOGLE_BOOKS_API_KEY}`;
  }

  const detailResponse = await fetch(detailUrl, {
    headers: {
      'User-Agent': 'Porcupine-Web/1.0'
    }
  });

  if (!detailResponse.ok) {
    return null;
  }

  return detailResponse.json();
}

/**
 * Extracts cover image from volume info
 */
function extractCoverImage(book: { imageLinks?: { thumbnail?: string; smallThumbnail?: string } }): string | null {
  const thumbnail = book.imageLinks?.thumbnail;
  if (thumbnail) {
    return thumbnail;
  }
  const smallThumbnail = book.imageLinks?.smallThumbnail;
  return smallThumbnail ?? null;
}

/**
 * Extracts ISBN from volume info
 */
function extractISBNFromVolumeInfo(
  book: { industryIdentifiers?: Array<{ type: string; identifier: string }> },
  fallbackISBN: string
): string {
  const identifier = book.industryIdentifiers?.find((id: { type: string; identifier: string }) =>
    id.type === 'ISBN_13' || id.type === 'ISBN_10'
  )?.identifier;
  return identifier ?? fallbackISBN;
}

/**
 * Google Books API lookup with two-step process
 * Step 1: Search by ISBN to get the selfLink
 * Step 2: Fetch detailed data using the selfLink
 */
export async function searchGoogleBooks(isbn: string): Promise<GoogleBooksResult | null> {
  // Step 1: Search by ISBN to get the selfLink
  const firstItem = await fetchGoogleBooksSearch(isbn);

  if (!firstItem?.selfLink) {
    return null;
  }

  // Step 2: Fetch detailed data using the selfLink
  const detailData = await fetchGoogleBooksDetail(firstItem.selfLink);

  // Extract detailed volume info
  const book = detailData?.volumeInfo as {
    title?: string;
    description?: string;
    imageLinks?: { thumbnail?: string; smallThumbnail?: string };
    publishedDate?: string;
    authors?: string[];
    publisher?: string;
    pageCount?: number;
    industryIdentifiers?: Array<{ type: string; identifier: string }>;
    categories?: string[];
    language?: string;
  } | undefined;

  if (!book) {
    return null;
  }

  const result: GoogleBooksResult = {
    title: book.title ?? null,
    description: book.description ? stripHtml(book.description) : null,
    coverImage: extractCoverImage(book),
    publishedDate: book.publishedDate ?? null,
    author: book.authors?.at(0) ?? null,
    authors: book.authors ?? null,
    publisher: book.publisher ?? null,
    pages: book.pageCount ?? null,
    isbn: extractISBNFromVolumeInfo(book, isbn),
    categories: book.categories ?? null,
    language: book.language ?? null
  };

  return result;
}

/**
 * Formats date for database (YYYY-MM-DD, YYYY-00-00, or -YYYY-00-00 for BCE)
 */
export function formatDate(dateStr: string): string | null {
  if (!dateStr) {return null;}

  const YEAR_PADDING_LENGTH = 4;

  // Handle BCE dates
  const isBCE = /\b(bce?|bc)\b/i.test(dateStr);
  const cleanDate = dateStr.replace(/\b(bce?|bc)\b/gi, '').trim();

  if (isBCE) {
    const year = Number.parseInt(cleanDate);
    if (!Number.isNaN(year)) {
      return `-${year.toString().padStart(YEAR_PADDING_LENGTH, '0')}-00-00`;
    }
  }

  // Try to parse as year only first
  const yearMatch = cleanDate.match(/^\d{4}$/);
  if (yearMatch) {
    return `${yearMatch[0]}-00-00`;
  }

  // Try to parse as full date
  if (cleanDate.includes('-') && cleanDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return cleanDate;
  }

  // Try to parse and format
  const date = new Date(cleanDate);
  if (!Number.isNaN(date.getTime())) {
    return date.toISOString().split('T')[0] ?? null;
  }

  return null;
}

/**
 * Checks if the input string is a URL (contains :// or starts with http)
 */
export function isUrl(input: string): boolean {
  return input.includes('://') || input.startsWith('http');
}

/**
 * Metadata extraction result for ISBN
 */
export interface MetadataResultForISBN {
  title: string | null;
  description: string | null;
  url: string;
  coverImage: string | null;
  publishedDate: string | null;
  readingTime: null;
  author: string | null;
  authors: string[] | null;
  publisher: string | null;
  pages: number | null;
  isbn: string;
  categories: string[] | null;
  domainName: string;
  language: string | null;
  contentType: 'book';
  isISBN: true;
}

/**
 * Builds response data for ISBN-based metadata extraction
 */
export function buildISBNResponse(
  bookData: GoogleBooksResult,
  isbn: string
): MetadataResultForISBN {
  return {
    title: bookData.title,
    description: bookData.description,
    url: `https://books.google.com/books?isbn=${isbn}`,
    coverImage: bookData.coverImage,
    publishedDate: bookData.publishedDate ? formatDate(bookData.publishedDate) : null,
    readingTime: null,
    author: bookData.author,
    authors: bookData.authors,
    publisher: bookData.publisher,
    pages: bookData.pages,
    isbn: bookData.isbn,
    categories: bookData.categories,
    domainName: bookData.publisher ?? 'Unknown Publisher',
    language: bookData.language,
    contentType: 'book',
    isISBN: true
  };
}

/**
 * Metadata extraction result for URL
 */
export interface URLMetadataResult {
  title: string | null;
  description: string | null;
  url: string;
  coverImage: string | null;
  publishedDate: string | null;
  readingTime: number;
  author: string | null;
  domainName: string;
  contentType: 'article';
  isISBN: false;
}

/**
 * Builds response data for URL-based metadata extraction
 */
export function buildURLResponse(
  metadata: {
    title?: string;
    description?: string;
    url?: string;
    image?: string;
    date?: string;
    author?: string;
  },
  validUrl: URL,
  readingTimeMinutes: number
): URLMetadataResult {
  return {
    title: metadata.title ?? null,
    description: metadata.description ? stripHtml(metadata.description) : null,
    url: metadata.url ?? validUrl.toString(),
    coverImage: metadata.image ?? null,
    publishedDate: metadata.date ? formatDate(metadata.date) : null,
    readingTime: readingTimeMinutes,
    author: metadata.author ?? null,
    domainName: validUrl.hostname,
    contentType: 'article',
    isISBN: false
  };
}
