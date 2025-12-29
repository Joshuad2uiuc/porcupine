import { parsePublishedDate } from '../dateUtils';

import type { GoogleBookData, GoogleBookItem } from './types';

/**
 * Strip HTML tags and decode HTML entities from text
 */
function stripHtml(html: string): string {
  if (!html) {return '';}
  return html
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&[^;]+;/g, ' ') // Replace HTML entities with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Extract cover image URL from Google Books image links
 * Prefers larger sizes and converts to HTTPS
 */
function extractCoverImage(imageLinks?: GoogleBookItem['volumeInfo']['imageLinks']): string | null {
  if (!imageLinks) {
    return null;
  }

  let coverImage: string | null = null;

  if (imageLinks.large) {
    coverImage = imageLinks.large;
  } else if (imageLinks.medium) {
    coverImage = imageLinks.medium;
  } else if (imageLinks.thumbnail) {
    coverImage = imageLinks.thumbnail;
  } else if (imageLinks.smallThumbnail) {
    coverImage = imageLinks.smallThumbnail;
  }

  if (coverImage?.startsWith('http:')) {
    coverImage = coverImage.replace('http:', 'https:');
  }

  return coverImage;
}

/**
 * Parse Google Books API response into structured book data
 */
export function parseGoogleBookResponse(detailData: GoogleBookItem, cleanISBN: string): GoogleBookData {
  const volumeInfo = detailData.volumeInfo;
  const coverImage = extractCoverImage(volumeInfo.imageLinks);

  return {
    title: volumeInfo.title || 'Unknown Title',
    authors: volumeInfo.authors ?? ['Unknown Author'],
    publishedDate: parsePublishedDate(volumeInfo.publishedDate),
    description: volumeInfo.description ? stripHtml(volumeInfo.description) : null,
    pageCount: volumeInfo.pageCount,
    coverImage,
    ...(volumeInfo.publisher && { publisher: volumeInfo.publisher }),
    isbn: cleanISBN,
    ...(volumeInfo.language && { language: volumeInfo.language }),
    categories: volumeInfo.categories
  };
}
