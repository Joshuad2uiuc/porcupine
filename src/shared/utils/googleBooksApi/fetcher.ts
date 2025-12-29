import { API_TIMEOUT_METADATA_EXTRACTION_MS } from '../../constants/api';
import type { Result } from '../../types/utility';

import { parseGoogleBookResponse } from './responseParser';
import type { GoogleBookData, GoogleBooksResponse, GoogleBookItem } from './types';

const HTTP_STATUS_TOO_MANY_REQUESTS = 429;
const MAX_RETRY_ATTEMPTS = 3;
const API_REQUEST_TIMEOUT_MS = 10000;

/**
 * Sleep utility for rate limiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Build Google Books API URL with optional API key
 */
function buildApiUrl(endpoint: string): string {
  let url = endpoint;
  if (process.env.GOOGLE_BOOKS_API_KEY) {
    const separator = endpoint.includes('?') ? '&' : '?';
    url += `${separator}key=${process.env.GOOGLE_BOOKS_API_KEY}`;
  }
  return url;
}

/**
 * Fetch with timeout controller
 */
async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const response = await fetch(url, {
    signal: controller.signal,
    headers: {
      'User-Agent': 'Porcupine-Web/1.0'
    }
  });

  clearTimeout(timeoutId);
  return response;
}

/**
 * Fetch book data from Google Books API using ISBN with rate limiting
 * Uses two-step process: search by ISBN, then fetch detailed data via selfLink
 */
export async function fetchBookDataFromGoogleBooks(
  isbn: string,
  retryCount: number = 0
): Promise<Result<GoogleBookData, Error>> {
  const cleanISBN = isbn.replace(/[\s-]/g, '');

  // Step 1: Search by ISBN to get the selfLink
  const searchUrl = buildApiUrl(`https://www.googleapis.com/books/v1/volumes?q=isbn:${cleanISBN}`);

  const searchResponse = await fetchWithTimeout(searchUrl, API_TIMEOUT_METADATA_EXTRACTION_MS);

  if (!searchResponse.ok) {
    // Handle rate limiting with exponential backoff
    if (searchResponse.status === HTTP_STATUS_TOO_MANY_REQUESTS && retryCount < MAX_RETRY_ATTEMPTS) {
      const delay = Math.pow(2, retryCount) * 1000 + Math.random() * 1000;
      const nextRetryCount = retryCount + 1;
      console.warn(
        `Rate limited, retrying in ${Math.round(delay)}ms (attempt ${nextRetryCount}/${MAX_RETRY_ATTEMPTS})`
      );
      await sleep(delay);
      return fetchBookDataFromGoogleBooks(isbn, nextRetryCount);
    }

    return {
      success: false,
      error: new Error(
        `Google Books API error: ${searchResponse.status} ${searchResponse.statusText}`
      )
    };
  }

  const searchData: GoogleBooksResponse = await searchResponse.json();

  if (!searchData.items || searchData.items.length === 0) {
    return {
      success: false,
      error: new Error('Book not found in Google Books')
    };
  }

  // Step 2: Fetch detailed data using selfLink
  const firstItem = searchData.items[0];

  if (!firstItem) {
    return {
      success: false,
      error: new Error('No items found in search results')
    };
  }

  const selfLink = buildApiUrl(firstItem.selfLink);
  const detailResponse = await fetchWithTimeout(selfLink, API_REQUEST_TIMEOUT_MS);

  if (!detailResponse.ok) {
    return {
      success: false,
      error: new Error(
        `Google Books API detail error: ${detailResponse.status} ${detailResponse.statusText}`
      )
    };
  }

  const detailData: GoogleBookItem = await detailResponse.json();

  return {
    success: true,
    data: parseGoogleBookResponse(detailData, cleanISBN)
  };
}
