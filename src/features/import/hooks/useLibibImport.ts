/**
 * Libib Import Hook
 *
 * Manages the state and logic for importing books from a Libib CSV file.
 * Handles CSV parsing, idempotent API calls, progress tracking, and error handling.
 *
 * Uses the centralized API client for all API calls to ensure consistent
 * error handling, retry logic, and type safety.
 */

import { createSignal, batch } from 'solid-js';

import { apiClient } from '../../../api/client';
import { parseLibibFile } from '../services/libibParser';
import type {
  ImportState,
  LibibBook,
  FailedImport,
  LibibParseResult,
} from '../types';
import { INITIAL_IMPORT_STATE } from '../types';

// Constants
const IMPORT_DELAY_MS = 150;
const DEFAULT_LIST_NAME = 'Libib';

/**
 * Sleep utility for rate limiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Hook for managing Libib CSV import
 */
export function useLibibImport() {
  const [state, setState] = createSignal<ImportState>(INITIAL_IMPORT_STATE);
  const [parsedBooks, setParsedBooks] = createSignal<LibibBook[]>([]);
  const [parseResult, setParseResult] = createSignal<LibibParseResult | null>(null);
  const [cancelRequested, setCancelRequested] = createSignal(false);

  /**
   * Parse a Libib CSV file
   */
  const parseFile = async(file: File): Promise<LibibParseResult | null> => {
    setState({ ...INITIAL_IMPORT_STATE, status: 'parsing' });

    const result = await parseLibibFile(file);

    batch(() => {
      setParsedBooks(result.books);
      setParseResult(result);
      setState({ ...INITIAL_IMPORT_STATE, status: 'ready', totalBooks: result.books.length });
    });

    return result;
  };

  /**
   * Process a single book during import using the centralized API client.
   * Uses Result-pattern methods that don't throw, avoiding try-catch blocks.
   */
  const processBook = async(book: LibibBook, listName: string): Promise<FailedImport | null> => {
    // Use API client for ISBN check (returns Result object)
    const checkResult = await apiClient.checkIsbn(book.isbn);

    if (!checkResult.success) {
      return { isbn: book.isbn, title: book.title, reason: checkResult.error, rowIndex: book.rowIndex };
    }

    const { exists, inUserLibrary, content } = checkResult.data;

    // Already in user's library - skip
    if (exists && inUserLibrary) {
      setState(prev => ({ ...prev, processed: prev.processed + 1, skipped: prev.skipped + 1 }));
      return null;
    }

    // Exists but not in library - add to library
    if (exists && content) {
      const addResult = await apiClient.addToLibraryWithList(content.id, listName);
      if (addResult.success && addResult.data.success) {
        setState(prev => ({ ...prev, processed: prev.processed + 1, addedToLibrary: prev.addedToLibrary + 1 }));
        return null;
      }
      const errorMsg = !addResult.success ? addResult.error : (addResult.data.error ?? 'Failed to add to library');
      return { isbn: book.isbn, title: book.title, reason: errorMsg, rowIndex: book.rowIndex };
    }

    // Doesn't exist - import from Google Books
    const importResult = await apiClient.importBook({
      isbn: book.isbn,
      title: book.title,
      authors: book.authors,
      publisher: book.publisher,
      description: book.description,
      publishDate: book.publishDate,
      listName,
    });

    if (!importResult.success) {
      return { isbn: book.isbn, title: book.title, reason: importResult.error, rowIndex: book.rowIndex };
    }

    if (importResult.data.success) {
      setState(prev => ({ ...prev, processed: prev.processed + 1, imported: prev.imported + 1 }));
      return null;
    }

    return { isbn: book.isbn, title: book.title, reason: importResult.data.error ?? 'Import failed', rowIndex: book.rowIndex };
  };

  /**
   * Start the import process
   */
  const startImport = async(listName: string = DEFAULT_LIST_NAME): Promise<void> => {
    const books = parsedBooks();
    if (books.length === 0) {
      return;
    }

    setCancelRequested(false);
    setState(prev => ({ ...prev, status: 'importing', processed: 0, imported: 0, skipped: 0, addedToLibrary: 0, failed: [], currentBook: null }));

    for (let i = 0; i < books.length; i += 1) {
      if (cancelRequested()) {
        setState(prev => ({ ...prev, status: 'cancelled', currentBook: null }));
        return;
      }

      const book = books.at(i);
      if (!book) {
        continue;
      }

      setState(prev => ({ ...prev, currentBook: book.title }));

      const failure = await processBook(book, listName);
      if (failure) {
        setState(prev => ({ ...prev, processed: prev.processed + 1, failed: [...prev.failed, failure] }));
      }

      if (i < books.length - 1) {
        await sleep(IMPORT_DELAY_MS);
      }
    }

    setState(prev => ({ ...prev, status: 'complete', currentBook: null }));
  };

  const cancelImport = (): void => {
    setCancelRequested(true);
  };

  const reset = (): void => {
    batch(() => {
      setState(INITIAL_IMPORT_STATE);
      setParsedBooks([]);
      setParseResult(null);
      setCancelRequested(false);
    });
  };

  return { state, parseResult, parseFile, startImport, cancelImport, reset };
}
