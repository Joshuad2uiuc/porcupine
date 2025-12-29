// Types for Libib CSV import functionality

/**
 * Parsed book data from Libib CSV export
 */
export interface LibibBook {
  /** ISBN-13 (preferred) or ISBN-10 converted to ISBN-13 */
  isbn: string;
  /** Book title from CSV */
  title: string;
  /** Array of author names */
  authors: string[];
  /** Publisher name */
  publisher?: string;
  /** Book description (HTML entities may be present) */
  description?: string;
  /** Publication date string (YYYY-MM-DD format) */
  publishDate?: string;
  /** Page count from Libib (we'll prefer Google Books though) */
  pageCount?: number;
  /** Original row index for error tracking */
  rowIndex: number;
}

/**
 * Result of parsing a Libib CSV file
 */
export interface LibibParseResult {
  /** Successfully parsed books with valid ISBNs */
  books: LibibBook[];
  /** Rows that couldn't be parsed (invalid ISBN, etc.) */
  skippedRows: SkippedRow[];
  /** Total rows in CSV (excluding header) */
  totalRows: number;
}

/**
 * A row that was skipped during CSV parsing
 */
export interface SkippedRow {
  rowIndex: number;
  title?: string;
  reason: string;
}

/**
 * Result of checking if an ISBN exists in the database
 */
export interface IsbnCheckResult {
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
 * Result of importing a single book
 */
export interface BookImportResult {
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

/**
 * A book that failed to import
 */
export interface FailedImport {
  isbn: string;
  title: string;
  reason: string;
  rowIndex: number;
}

/**
 * Import progress state
 */
export type ImportStatus = 'idle' | 'parsing' | 'ready' | 'importing' | 'complete' | 'cancelled' | 'error';

/**
 * Full import state for tracking progress
 */
export interface ImportState {
  status: ImportStatus;
  /** Total books found in CSV */
  totalBooks: number;
  /** Number of books processed so far */
  processed: number;
  /** Successfully imported (new books) */
  imported: number;
  /** Already in user's library (skipped) */
  skipped: number;
  /** Existing content added to library (no API call needed) */
  addedToLibrary: number;
  /** Books that failed to import */
  failed: FailedImport[];
  /** Currently processing book title */
  currentBook: string | null;
  /** Error message if status is 'error' */
  errorMessage?: string;
}

/**
 * Initial import state
 */
export const INITIAL_IMPORT_STATE: ImportState = {
  status: 'idle',
  totalBooks: 0,
  processed: 0,
  imported: 0,
  skipped: 0,
  addedToLibrary: 0,
  failed: [],
  currentBook: null,
};
