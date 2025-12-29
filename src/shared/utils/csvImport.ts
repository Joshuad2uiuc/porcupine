// CSV Import utilities for different library sources

// ISBN constants
const ISBN_10_LENGTH = 10;
const ISBN_13_LENGTH = 13;
const ISBN_13_BASE_LENGTH = 12; // Length before check digit
const ISBN_10_TO_13_PREFIX = '978';
const ISBN_10_BASE_LENGTH = 9; // First 9 digits of ISBN-10 used for conversion
const ISBN_CHECK_DIGIT_MULTIPLIER_EVEN = 1;
const ISBN_CHECK_DIGIT_MULTIPLIER_ODD = 3;
const SIMPLE_FORMAT_MAX_COLUMNS = 3; // Maximum columns for simple format detection

export type CsvSource = 'libib' | 'goodreads' | 'instapaper' | 'pocket' | 'simple' | 'unknown';

export interface CsvColumn {
  name: string;
  index: number;
}

export interface CsvFormat {
  source: CsvSource;
  columns: {
    // Book-specific fields
    isbn13?: CsvColumn;
    isbn10?: CsvColumn;
    isbn?: CsvColumn;
    title?: CsvColumn;
    author?: CsvColumn;
    publishDate?: CsvColumn;
    description?: CsvColumn;
    publisher?: CsvColumn;
    coverImage?: CsvColumn;
    // Article-specific fields
    url?: CsvColumn;
    folder?: CsvColumn;
    timestamp?: CsvColumn;
    tags?: CsvColumn;
    selection?: CsvColumn;
  };
}

export interface ParsedBook {
  isbn: string;
  title?: string;
  authors?: string[];
  publishedDate?: string; // Kept as string from CSV, will be parsed to Date in API
  description?: string;
  publisher?: string;
  coverImage?: string;
  source: CsvSource;
}

export interface ParsedArticle {
  url: string;
  title?: string;
  description?: string;
  folder?: string;
  timestamp?: string;
  tags?: string[];
  source: CsvSource;
}

export type ParsedContent = ParsedBook | ParsedArticle;

export function isArticle(content: ParsedContent): content is ParsedArticle {
  return 'url' in content;
}

export function isBook(content: ParsedContent): content is ParsedBook {
  return 'isbn' in content;
}

/**
 * Detect the CSV source based on headers
 */
export function detectCsvSource(headers: string[]): CsvSource {
  const headerMap = headers.map(h => h.toLowerCase().trim());

  // Libib detection - look for specific Libib columns
  if (headerMap.includes('ean_isbn13') &&
      headerMap.includes('upc_isbn10') &&
      headerMap.includes('item_type')) {
    return 'libib';
  }

  // Instapaper detection - look for specific Instapaper columns
  if (headerMap.includes('url') &&
      headerMap.includes('folder') &&
      headerMap.includes('timestamp') &&
      headerMap.includes('tags')) {
    return 'instapaper';
  }

  // Goodreads detection - look for typical Goodreads columns
  if (headerMap.includes('book id') &&
      headerMap.includes('isbn') &&
      headerMap.includes('my rating')) {
    return 'goodreads';
  }

  // Simple format - just ISBN column
  if (headerMap.includes('isbn') && headers.length <= SIMPLE_FORMAT_MAX_COLUMNS) {
    return 'simple';
  }

  return 'unknown';
}

/**
 * Create column mapping for the detected source
 */
export function createColumnMapping(headers: string[], source: CsvSource): CsvFormat {
  const headerMap = headers.map((h, index) => ({
    name: h.toLowerCase().trim(),
    index
  }));

  const findColumn = (names: string[]): CsvColumn | undefined => {
    for (const name of names) {
      const found = headerMap.find(h => h.name === name);
      if (found) {
        const headerName = headers[found.index];
        if (headerName) {
          return { name: headerName, index: found.index };
        }
      }
    }
    // eslint-disable-next-line no-undefined
    return undefined;
  };

  const columns: CsvFormat['columns'] = {};

  switch (source) {
    case 'libib':
      columns.isbn13 = findColumn(['ean_isbn13']);
      columns.isbn10 = findColumn(['upc_isbn10']);
      columns.title = findColumn(['title']);
      columns.author = findColumn(['creators']);
      columns.publishDate = findColumn(['publish_date']);
      columns.description = findColumn(['description']);
      columns.publisher = findColumn(['publisher']);
      columns.coverImage = findColumn(['cover_image', 'image_url', 'thumbnail']);
      break;

    case 'instapaper':
      columns.url = findColumn(['url']);
      columns.title = findColumn(['title']);
      columns.description = findColumn(['selection']);
      columns.folder = findColumn(['folder']);
      columns.timestamp = findColumn(['timestamp']);
      columns.tags = findColumn(['tags']);
      break;

    case 'goodreads':
      columns.isbn = findColumn(['isbn', 'isbn13']);
      columns.isbn10 = findColumn(['isbn10']);
      columns.title = findColumn(['title']);
      columns.author = findColumn(['author']);
      columns.publishDate = findColumn(['year published', 'publication year']);
      columns.publisher = findColumn(['publisher']);
      columns.coverImage = findColumn(['cover_image', 'image_url', 'thumbnail']);
      break;

    case 'simple':
      columns.isbn = findColumn(['isbn']);
      columns.title = findColumn(['title']);
      columns.author = findColumn(['author']);
      columns.publisher = findColumn(['publisher']);
      columns.coverImage = findColumn(['cover_image', 'image_url', 'thumbnail', 'cover']);
      break;

    default:
      // Try to guess common column names
      columns.isbn = findColumn(['isbn', 'isbn13', 'ean_isbn13']);
      columns.isbn10 = findColumn(['isbn10', 'upc_isbn10']);
      columns.title = findColumn(['title']);
      columns.author = findColumn(['author', 'authors', 'creator', 'creators']);
      columns.publishDate = findColumn(['publish_date', 'publication_date', 'year']);
      columns.description = findColumn(['description', 'summary']);
      columns.publisher = findColumn(['publisher']);
      columns.coverImage = findColumn(['cover_image', 'image_url', 'thumbnail', 'cover']);
  }

  return { source, columns };
}

/**
 * Parse a single CSV line, handling quoted fields and commas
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
        // Escaped quote
        current += '"';
        i += 2;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i += 1;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator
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
 * Helper function to get a value from a CSV row by column
 */
function getValueFromRow(row: string[], column?: CsvColumn): string | null {
  if (!column || column.index >= row.length) {return null;}
  const value = row[column.index]?.trim();
  return value && value !== '' ? value : null;
}

/**
 * Parse author string into array of individual authors
 */
function parseAuthors(authorString: string): string[] {
  // Handle different author formats
  if (authorString.includes(';')) {
    return authorString.split(';').map(a => a.trim()).filter(a => a.length > 0);
  } else if (authorString.includes(',') && !authorString.includes(' and ')) {
    // Check if it's "Last, First" format or multiple authors
    const parts = authorString.split(',');
    if (parts.length === 2 && !parts[1]?.trim().includes(' ')) {
      // Likely "Last, First" format
      return [authorString.trim()];
    } else {
      // Multiple authors separated by commas
      return parts.map(a => a.trim()).filter(a => a.length > 0);
    }
  } else if (authorString.includes(' and ')) {
    return authorString.split(' and ').map(a => a.trim()).filter(a => a.length > 0);
  } else {
    return [authorString.trim()];
  }
}

/**
 * Extract article data from a CSV row based on the format
 */
function extractArticleFromRow(row: string[], format: CsvFormat): ParsedArticle | null {
  const getValue = (column?: CsvColumn) => getValueFromRow(row, column);

  // Get URL - required for articles
  const url = getValue(format.columns.url);

  if (!url) {
    return null; // Skip rows without URL
  }

  // Validate URL format
  new URL(url);

  // Extract other fields
  const title = getValue(format.columns.title);
  const description = getValue(format.columns.description);
  const folder = getValue(format.columns.folder);
  const timestamp = getValue(format.columns.timestamp);
  const tagsString = getValue(format.columns.tags);

  // Parse tags - Instapaper uses JSON array format like "[]" or "['tag1','tag2']"
  let tags: string[] | undefined;
  if (tagsString && tagsString !== '[]') {
    // Try to parse as JSON array
    const parsed = JSON.parse(tagsString.replace(/'/g, '"'));
    if (Array.isArray(parsed)) {
      tags = parsed.filter(tag => typeof tag === 'string' && tag.trim() !== '');
    } else {
      // If not an array, treat as comma-separated
      tags = tagsString.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
    }
  }

  return {
    url,
    ...(title && { title }),
    ...(description && { description }),
    ...(folder && { folder }),
    ...(timestamp && { timestamp }),
    ...(tags && { tags }),
    source: format.source
  };
}

/**
 * Extract book data from a CSV row based on the format
 */
function extractBookFromRow(row: string[], format: CsvFormat): ParsedBook | null {
  const getValue = (column?: CsvColumn) => getValueFromRow(row, column);

  // Get ISBN - prefer ISBN-13, fallback to ISBN-10, then generic ISBN
  const isbn13 = getValue(format.columns.isbn13);
  const isbn10 = getValue(format.columns.isbn10);
  const genericIsbn = getValue(format.columns.isbn);
  let isbn = isbn13;
  isbn ??= isbn10;
  isbn ??= genericIsbn;

  if (!isbn) {
    return null; // Skip rows without ISBN
  }

  // Clean ISBN (remove hyphens, spaces)
  isbn = isbn.replace(/[\s-]/g, '');

  // Validate ISBN format (10 or 13 digits)
  if (isbn.length !== ISBN_10_LENGTH && isbn.length !== ISBN_13_LENGTH) {
    return null; // Skip invalid ISBNs
  }
  if (!/^\d+$/.test(isbn)) {
    return null; // Skip non-numeric ISBNs
  }

  // Extract other fields
  const title = getValue(format.columns.title);
  const authorString = getValue(format.columns.author);
  const publishedDate = getValue(format.columns.publishDate);
  const description = getValue(format.columns.description);
  const publisher = getValue(format.columns.publisher);
  const coverImage = getValue(format.columns.coverImage);

  // Parse authors
  const authors = authorString ? parseAuthors(authorString) : null;

  return {
    isbn,
    ...(title && { title }),
    ...(authors && { authors }),
    ...(publishedDate && { publishedDate }),
    ...(description && { description }),
    ...(publisher && { publisher }),
    ...(coverImage && { coverImage }),
    source: format.source
  };
}

/**
 * Calculate ISBN-13 check digit
 */
function calculateISBN13CheckDigit(base12: string): string {
  let sum = 0;
  for (let i = 0; i < ISBN_13_BASE_LENGTH; i += 1) {
    const digit = Number.parseInt(base12.charAt(i), 10);
    sum += digit * (i % 2 === 0 ? ISBN_CHECK_DIGIT_MULTIPLIER_EVEN : ISBN_CHECK_DIGIT_MULTIPLIER_ODD);
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit.toString();
}

/**
 * Parse CSV content and extract content data (books or articles)
 */
export function parseCSV(content: string): {
  books: ParsedBook[];
  articles: ParsedArticle[];
  source: CsvSource;
  errors: string[];
} {
  const lines = content.trim().split('\n');
  const errors: string[] = [];

  if (lines.length < 2) {
    errors.push('CSV must have at least a header row and one data row');
    return { books: [], articles: [], source: 'unknown', errors };
  }

  // Parse headers
  const firstLine = lines[0];
  if (!firstLine) {
    errors.push('CSV file appears to be empty');
    return { books: [], articles: [], source: 'unknown', errors };
  }
  const headers = parseCSVLine(firstLine);
  const source = detectCsvSource(headers);
  const format = createColumnMapping(headers, source);

  const books: ParsedBook[] = [];
  const articles: ParsedArticle[] = [];

  // Parse data rows
  for (let i = 1; i < lines.length; i += 1) {
    const line = lines.at(i);
    if (!line || typeof line !== 'string') {
      continue;
    }
    const row = parseCSVLine(line);

    if (row.length < headers.length) {
      // Skip rows that are too short (likely empty or incomplete)
      continue;
    }

    // Parse content based on source type
    if (source === 'instapaper') {
      const article = extractArticleFromRow(row, format);
      if (article) {
        articles.push(article);
      }
    } else {
      const book = extractBookFromRow(row, format);
      if (book) {
        books.push(book);
      }
    }
  }

  return { books, articles, source, errors };
}

/**
 * Get clean ISBN for API calls (prefer ISBN-13)
 */
export function getPreferredISBN(isbn: string): string {
  const clean = isbn.replace(/[\s-]/g, '');

  // If it's already 13 digits, use it
  if (clean.length === ISBN_13_LENGTH) {
    return clean;
  }

  // If it's 10 digits, convert to 13 (basic conversion - add 978 prefix and recalculate check digit)
  if (clean.length === ISBN_10_LENGTH) {
    // Simple conversion - in production you'd want proper check digit calculation
    const base = `${ISBN_10_TO_13_PREFIX}${clean.substring(0, ISBN_10_BASE_LENGTH)}`;
    return base + calculateISBN13CheckDigit(base);
  }

  return clean;
}