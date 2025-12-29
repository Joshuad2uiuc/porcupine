import type { Result } from '../../types/utility';

import { fetchBookDataFromGoogleBooks } from './fetcher';
import type { GoogleBookData } from './types';

const BATCH_REQUEST_DELAY_MS = 500;

/**
 * Sleep utility for rate limiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Batch fetch book data for multiple ISBNs with careful rate limiting
 */
export async function fetchBooksInBatches(
  isbns: string[],
  batchSize: number = 3,
  delayMs: number = 2000,
  onProgress?: (
    processed: number,
    total: number,
    book: GoogleBookData | null,
    error: string | null,
    isbn?: string
  ) => void
): Promise<Result<GoogleBookData[], Error>> {
  const books: GoogleBookData[] = [];

  for (let i = 0; i < isbns.length; i += batchSize) {
    const batch = isbns.slice(i, i + batchSize);

    // Process batch sequentially to avoid overwhelming the API
    for (let j = 0; j < batch.length; j += 1) {
      // eslint-disable-next-line security/detect-object-injection
      const isbn = batch[j];
      if (!isbn) {
        continue;
      }
      const currentIndex = i + j + 1;

      onProgress?.(currentIndex, isbns.length, null, null, isbn);

      const result = await fetchBookDataFromGoogleBooks(isbn);
      if (result.success) {
        books.push(result.data);
        onProgress?.(currentIndex, isbns.length, result.data, null, isbn);
      } else {
        onProgress?.(currentIndex, isbns.length, null, result.error.message, isbn);
      }

      // Small delay between individual requests within batch
      if (j < batch.length - 1) {
        await sleep(BATCH_REQUEST_DELAY_MS);
      }
    }

    // Longer delay between batches
    if (i + batchSize < isbns.length) {
      await sleep(delayMs);
    }
  }

  return {
    success: true,
    data: books
  };
}
