// Libib CSV parser for client-side processing
// Parses Libib library export CSV files and extracts book data
/* eslint-disable no-undefined, security/detect-object-injection, max-statements */
/* eslint-disable complexity, sonarjs/cognitive-complexity, @typescript-eslint/prefer-nullish-coalescing */

import type { LibibBook, LibibParseResult, SkippedRow } from '../types';

// ISBN constants
const ISBN_10_LENGTH = 10;
const ISBN_13_LENGTH = 13;
const ISBN_10_BASE_LENGTH = 9;
const ISBN_13_BASE_LENGTH = 12;
const ISBN_10_TO_13_PREFIX = '978';
const ISBN_CHECK_DIGIT_MULTIPLIER_EVEN = 1;
const ISBN_CHECK_DIGIT_MULTIPLIER_ODD = 3;
const CHECK_DIGIT_MODULO = 10;

// Libib CSV column names (lowercase for matching)
const LIBIB_COLUMNS = {
  ISBN_13: 'ean_isbn13',
  ISBN_10: 'upc_isbn10',
  TITLE: 'title',
  CREATORS: 'creators',
  DESCRIPTION: 'description',
  PUBLISHER: 'publisher',
  PUBLISH_DATE: 'publish_date',
  LENGTH: 'length', // Page count
  ITEM_TYPE: 'item_type',
} as const;

/**
 * Parse a single CSV line, handling quoted fields and commas within quotes
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;

  while (i < line.length) {
    const char = line.charAt(i);

    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line.charAt(i + 1) === '"') {
        // Escaped quote (two consecutive quotes)
        current += '"';
        i += 2;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i += 1;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator (only when not in quotes)
      result.push(current.trim());
      current = '';
      i += 1;
    } else {
      current += char;
      i += 1;
    }
  }

  // Add the last field
  result.push(current.trim());

  return result;
}

/**
 * Calculate ISBN-13 check digit from the first 12 digits
 */
function calculateISBN13CheckDigit(base12: string): string {
  let sum = 0;
  for (let i = 0; i < ISBN_13_BASE_LENGTH; i += 1) {
    const digit = Number.parseInt(base12.charAt(i), 10);
    const multiplier = i % 2 === 0 ? ISBN_CHECK_DIGIT_MULTIPLIER_EVEN : ISBN_CHECK_DIGIT_MULTIPLIER_ODD;
    sum += digit * multiplier;
  }
  const checkDigit = (CHECK_DIGIT_MODULO - (sum % CHECK_DIGIT_MODULO)) % CHECK_DIGIT_MODULO;
  return checkDigit.toString();
}

/**
 * Convert ISBN-10 to ISBN-13
 */
function convertISBN10ToISBN13(isbn10: string): string {
  const base = `${ISBN_10_TO_13_PREFIX}${isbn10.substring(0, ISBN_10_BASE_LENGTH)}`;
  return base + calculateISBN13CheckDigit(base);
}

/**
 * Clean and validate an ISBN, returning ISBN-13 format if valid
 */
function cleanAndValidateISBN(rawIsbn: string | null | undefined): string | null {
  if (!rawIsbn) {
    return null;
  }

  // Remove hyphens, spaces, and other non-alphanumeric characters
  const cleaned = rawIsbn.replace(/[\s-]/g, '');

  // Check length
  if (cleaned.length !== ISBN_10_LENGTH && cleaned.length !== ISBN_13_LENGTH) {
    return null;
  }

  // Check if all digits (ISBN-10 can have 'X' as last digit)
  if (cleaned.length === ISBN_10_LENGTH) {
    if (!/^\d{9}[\dXx]$/.test(cleaned)) {
      return null;
    }
    // Convert to ISBN-13
    return convertISBN10ToISBN13(cleaned);
  }

  // ISBN-13 must be all digits
  if (!/^\d{13}$/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

/**
 * Parse author string into array of individual authors
 * Libib uses various formats: semicolons, commas, "and"
 */
function parseAuthors(authorString: string | null | undefined): string[] {
  if (!authorString) {
    return [];
  }

  // Handle different author formats
  if (authorString.includes(';')) {
    return authorString.split(';').map(a => a.trim()).filter(a => a.length > 0);
  }

  if (authorString.includes(',') && !authorString.includes(' and ')) {
    // Check if it's "Last, First" format or multiple authors
    const parts = authorString.split(',');
    if (parts.length === 2 && parts[1] && !parts[1].trim().includes(' ')) {
      // Likely "Last, First" format - keep as single author
      return [authorString.trim()];
    }
    // Multiple authors separated by commas
    return parts.map(a => a.trim()).filter(a => a.length > 0);
  }

  if (authorString.includes(' and ')) {
    return authorString.split(' and ').map(a => a.trim()).filter(a => a.length > 0);
  }

  return [authorString.trim()];
}

/**
 * Decode HTML entities in a string
 */
function decodeHTMLEntities(text: string | null | undefined): string | undefined {
  if (!text) {
    return undefined;
  }

  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&nbsp;/g, ' ');
}

/**
 * Check if the CSV headers match Libib format
 */
export function isLibibCSV(headers: string[]): boolean {
  const headerSet = new Set(headers.map(h => h.toLowerCase().trim()));
  return (
    headerSet.has(LIBIB_COLUMNS.ISBN_13) &&
    headerSet.has(LIBIB_COLUMNS.ISBN_10) &&
    headerSet.has(LIBIB_COLUMNS.ITEM_TYPE)
  );
}

/**
 * Parse a Libib CSV file content and extract book data
 */
export function parseLibibCSV(csvContent: string): LibibParseResult {
  const lines = csvContent.trim().split('\n');
  const books: LibibBook[] = [];
  const skippedRows: SkippedRow[] = [];

  if (lines.length < 2) {
    return {
      books: [],
      skippedRows: [{ rowIndex: 0, reason: 'CSV must have at least a header row and one data row' }],
      totalRows: 0,
    };
  }

  // Parse headers
  const headerLine = lines[0];
  if (!headerLine) {
    return {
      books: [],
      skippedRows: [{ rowIndex: 0, reason: 'CSV file appears to be empty' }],
      totalRows: 0,
    };
  }

  const headers = parseCSVLine(headerLine);
  const headerMap = new Map<string, number>();
  headers.forEach((header, index) => {
    headerMap.set(header.toLowerCase().trim(), index);
  });

  // Validate it's a Libib CSV
  if (!isLibibCSV(headers)) {
    return {
      books: [],
      skippedRows: [{ rowIndex: 0, reason: 'Not a valid Libib CSV file. Missing required columns.' }],
      totalRows: 0,
    };
  }

  // Get column indices
  const isbn13Index = headerMap.get(LIBIB_COLUMNS.ISBN_13);
  const isbn10Index = headerMap.get(LIBIB_COLUMNS.ISBN_10);
  const titleIndex = headerMap.get(LIBIB_COLUMNS.TITLE);
  const creatorsIndex = headerMap.get(LIBIB_COLUMNS.CREATORS);
  const descriptionIndex = headerMap.get(LIBIB_COLUMNS.DESCRIPTION);
  const publisherIndex = headerMap.get(LIBIB_COLUMNS.PUBLISHER);
  const publishDateIndex = headerMap.get(LIBIB_COLUMNS.PUBLISH_DATE);
  const lengthIndex = headerMap.get(LIBIB_COLUMNS.LENGTH);
  const itemTypeIndex = headerMap.get(LIBIB_COLUMNS.ITEM_TYPE);

  // Parse data rows
  const totalRows = lines.length - 1;

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line || line.trim() === '') {
      continue;
    }

    const row = parseCSVLine(line);
    const rowIndex = i;

    // Check if it's a book (Libib can export other item types)
    const itemType = itemTypeIndex !== undefined ? row[itemTypeIndex]?.toLowerCase().trim() : 'book';
    if (itemType !== 'book') {
      skippedRows.push({
        rowIndex,
        title: titleIndex !== undefined ? row[titleIndex] : undefined,
        reason: `Not a book (item type: ${itemType})`,
      });
      continue;
    }

    // Get ISBN (prefer ISBN-13, fallback to ISBN-10)
    const rawIsbn13 = isbn13Index !== undefined ? row[isbn13Index] : null;
    const rawIsbn10 = isbn10Index !== undefined ? row[isbn10Index] : null;

    let isbn = cleanAndValidateISBN(rawIsbn13);
    if (!isbn) {
      isbn = cleanAndValidateISBN(rawIsbn10);
    }

    const title = titleIndex !== undefined ? row[titleIndex]?.trim() : '';

    if (!isbn) {
      skippedRows.push({
        rowIndex,
        title: title || 'Unknown',
        reason: 'Invalid or missing ISBN',
      });
      continue;
    }

    // Extract other fields
    const creatorsRaw = creatorsIndex !== undefined ? row[creatorsIndex] : null;
    const descriptionRaw = descriptionIndex !== undefined ? row[descriptionIndex] : null;
    const publisherRaw = publisherIndex !== undefined ? row[publisherIndex] : null;
    const publishDateRaw = publishDateIndex !== undefined ? row[publishDateIndex] : null;
    const lengthRaw = lengthIndex !== undefined ? row[lengthIndex] : null;

    const book: LibibBook = {
      isbn,
      title: decodeHTMLEntities(title) || `Book ${isbn}`,
      authors: parseAuthors(creatorsRaw),
      publisher: decodeHTMLEntities(publisherRaw),
      description: decodeHTMLEntities(descriptionRaw),
      publishDate: publishDateRaw || undefined,
      pageCount: lengthRaw ? Number.parseInt(lengthRaw, 10) : undefined,
      rowIndex,
    };

    books.push(book);
  }

  return {
    books,
    skippedRows,
    totalRows,
  };
}

/**
 * Read a File object and parse it as Libib CSV
 */
export async function parseLibibFile(file: File): Promise<LibibParseResult> {
  const content = await file.text();
  return parseLibibCSV(content);
}
