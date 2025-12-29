// Metadata extraction utilities for URLs and ISBNs
import { API_TIMEOUT_METADATA_EXTRACTION_MS } from '../constants/api';

import { parsePublishedDate } from './dateUtils';

// Reading speed constants
export const AVERAGE_WORDS_PER_MINUTE = 225; // Average reading speed for calculating reading time

export interface ExtractedMetadata {
  title: string | null;
  description: string | null;
  url: string;
  coverImage: string | null;
  publishedDate: Date | null; // Changed from string to Date
  readingTime: number | null;
  author: string | null;
  domainName: string;
  contentType: 'article' | 'book';
  isISBN: boolean;
  pages?: number | null; // For books
}

/**
 * Extract metadata from a URL using metascraper
 */
export async function extractUrlMetadata(url: string): Promise<ExtractedMetadata | null> {
  // Import metascraper modules dynamically
  const metascraper = (await import('metascraper')).default;
  const metascraperAuthor = (await import('metascraper-author')).default;
  const metascraperDate = (await import('metascraper-date')).default;
  const metascraperDescription = (await import('metascraper-description')).default;
  const metascraperImage = (await import('metascraper-image')).default;
  const metascraperReadability = (await import('metascraper-readability')).default;
  const metascraperTitle = (await import('metascraper-title')).default;
  const metascraperUrl = (await import('metascraper-url')).default;

  // Initialize scraper
  const scraper = metascraper([
    metascraperTitle(),
    metascraperDescription(),
    metascraperImage(),
    metascraperDate(),
    metascraperAuthor(),
    metascraperUrl(),
    metascraperReadability()
  ]);

  // Fetch HTML content with timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_METADATA_EXTRACTION_MS);

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Porcupine-MetadataBot/1.0)'
    },
    signal: controller.signal
  });

  clearTimeout(timeoutId);

  if (!response.ok) {
    return null;
  }

  const html = await response.text();
  const metadata = await scraper({ url, html });

  // Strip HTML tags from description
  const stripHtml = (htmlStr: string): string => {
    if (!htmlStr) {return '';}
    return htmlStr
      .replace(/<[^>]*>/g, '')
      .replace(/&[^;]+;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Calculate reading time from readability content only
  let readingTimeMinutes = null;
  if (metadata.readability) {
    const content = stripHtml(metadata.readability);
    const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
    // Average reading speed is ~200-250 words per minute, using AVERAGE_WORDS_PER_MINUTE
    readingTimeMinutes = Math.max(1, Math.round(wordCount / AVERAGE_WORDS_PER_MINUTE));
  }

  // Get domain name
  const domainName = new URL(url).hostname.toLowerCase().replace(/^www\./, '');

  return {
    title: metadata.title ?? null,
    description: metadata.description ? stripHtml(metadata.description) : null,
    url: metadata.url ?? url,
    coverImage: metadata.image ?? null,
    publishedDate: parsePublishedDate(metadata.date), // Use dateUtils parser
    readingTime: readingTimeMinutes,
    author: metadata.author ?? null,
    domainName,
    contentType: 'article',
    isISBN: false
  };
}

/**
 * Extract metadata from an ISBN using Google Books API
 */
export async function extractISBNMetadata(isbn: string): Promise<ExtractedMetadata | null> {
  const { fetchBookDataFromGoogleBooks } = await import('./googleBooksApi');
  const cleanISBN = isbn.replace(/[\s-]/g, '');
  const result = await fetchBookDataFromGoogleBooks(cleanISBN);

  if (!result.success) {
    return null;
  }

  const bookData = result.data;
  return {
    title: bookData.title,
    description: bookData.description ?? null,
    url: `https://books.google.com/books?isbn=${cleanISBN}`,
    coverImage: bookData.coverImage ?? null,
    publishedDate: bookData.publishedDate ?? null,
    readingTime: null,
    author: bookData.authors?.[0] ?? null,
    domainName: bookData.publisher ?? 'Unknown Publisher',
    contentType: 'book',
    isISBN: true,
    pages: bookData.pageCount ?? null
  };
}

/**
 * Detect if a string is an ISBN
 */
export function isISBN(input: string): boolean {
  return /^[\d\s-]{10,17}[\dx]?$/i.test(input.trim());
}

/**
 * Extract metadata from either a URL or ISBN
 */
export async function extractMetadata(input: string): Promise<ExtractedMetadata | null> {
  if (isISBN(input)) {
    return extractISBNMetadata(input);
  } else {
    return extractUrlMetadata(input);
  }
}
