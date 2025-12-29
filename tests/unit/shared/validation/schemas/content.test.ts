/**
 * Content Validation Schema Tests
 *
 * Comprehensive unit tests for content validation schemas.
 * Tests both success and failure cases with detailed error message validation.
 *
 * ESLint Disables:
 * - max-lines: Comprehensive schema validation requires many test cases (500+ lines)
 * - max-lines-per-function: Test suites contain extensive test cases per schema
 * - no-magic-numbers: Test assertions use literal values for validation boundaries
 * - no-non-null-assertion: Tests assert expected structure of successful parse results
 */


import { describe, it, expect } from 'vitest';

import {
  createContentSchema,
  updateContentSchema,
  importContentSchema,
  contentTypeSchema,
  searchSchema,
  extractMetadataSchema,
  contentResponseSchema,
  catalogResponseSchema,
  importResponseSchema,
} from '~/shared/validation/schemas/content.schemas';

// Test constants
const EXAMPLE_URL = 'https://example.com/article';

// ============================================================================
// contentTypeSchema Tests
// ============================================================================

describe('contentTypeSchema', () => {
  it('should validate BOOK type', () => {
    const result = contentTypeSchema.safeParse('BOOK');
    expect(result.success).toBe(true);
  });

  it('should validate ARTICLE type', () => {
    const result = contentTypeSchema.safeParse('ARTICLE');
    expect(result.success).toBe(true);
  });

  it('should validate PAPER type', () => {
    const result = contentTypeSchema.safeParse('PAPER');
    expect(result.success).toBe(true);
  });

  it('should reject invalid content type', () => {
    const result = contentTypeSchema.safeParse('VIDEO');
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// createContentSchema Tests
// ============================================================================

describe('createContentSchema', () => {
  it('should validate basic URL content creation', () => {
    const validData = {
      title: 'Interesting Article',
      type: 'article',
      url: EXAMPLE_URL
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Interesting Article');
      expect(result.data.type).toBe('ARTICLE');
      expect(result.data.url).toBe(EXAMPLE_URL);
    }
  });

  it('should transform type to uppercase', () => {
    const validData = {
      title: 'My Book',
      type: 'book',
      isbn: '9781234567890'
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe('BOOK');
    }
  });

  it('should validate ISBN content creation', () => {
    const validData = {
      title: 'Great Book',
      type: 'book',
      isbn: '978-0-123456-78-9',
      isISBN: true,
      pages: 350
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isbn).toBe('978-0-123456-78-9');
      expect(result.data.isISBN).toBe(true);
      expect(result.data.pages).toBe(350);
    }
  });

  it('should validate content with authors array', () => {
    const validData = {
      title: 'Multi-Author Book',
      type: 'book',
      authors: ['Author One', 'Author Two', 'Author Three']
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.authors).toHaveLength(3);
      expect(result.data.authors).toEqual(['Author One', 'Author Two', 'Author Three']);
    }
  });

  it('should validate content with all optional fields', () => {
    const validData = {
      title: 'Complete Content',
      description: 'A comprehensive description',
      type: 'article',
      url: EXAMPLE_URL,
      authors: ['John Doe'],
      domainName: 'example.com',
      actionType: 'read',
      categories: ['Technology', 'Science'],
      language: 'en',
      pages: 25,
      publishedDate: '2024-01-15',
      readingTime: 15
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBe('A comprehensive description');
      expect(result.data.categories).toEqual(['Technology', 'Science']);
      expect(result.data.readingTime).toBe(15);
    }
  });

  it('should reject missing title', () => {
    const invalidData = {
      type: 'article',
      url: EXAMPLE_URL
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject empty title', () => {
    const invalidData = {
      title: '',
      type: 'article',
      url: EXAMPLE_URL
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Title is required');
      expect(result.error.errors[0]!.path).toEqual(['title']);
    }
  });

  it('should reject title exceeding max length', () => {
    const invalidData = {
      title: 'a'.repeat(501),
      type: 'article',
      url: EXAMPLE_URL
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Title too long');
      expect(result.error.errors[0]!.path).toEqual(['title']);
    }
  });

  it('should reject description exceeding max length', () => {
    const invalidData = {
      title: 'Valid Title',
      description: 'a'.repeat(2001),
      type: 'article'
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Description too long');
    }
  });

  it('should reject invalid URL format', () => {
    const invalidData = {
      title: 'Article',
      type: 'article',
      url: 'not-a-valid-url'
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid URL');
    }
  });

  it('should accept empty string as URL', () => {
    const validData = {
      title: 'Manual Entry',
      type: 'book',
      url: ''
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should transform string pages to number', () => {
    const validData = {
      title: 'Book',
      type: 'book',
      pages: '250'
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.pages).toBe(250);
      expect(typeof result.data.pages).toBe('number');
    }
  });

  it('should reject negative pages', () => {
    const invalidData = {
      title: 'Book',
      type: 'book',
      pages: -10
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject zero pages', () => {
    const invalidData = {
      title: 'Book',
      type: 'book',
      pages: 0
    };

    const result = createContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept Date object for publishedDate', () => {
    const validData = {
      title: 'Article',
      type: 'article',
      publishedDate: new Date('2024-01-15')
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should accept string for publishedDate', () => {
    const validData = {
      title: 'Article',
      type: 'article',
      publishedDate: '2024-01-15'
    };

    const result = createContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

// ============================================================================
// updateContentSchema Tests
// ============================================================================

describe('updateContentSchema', () => {
  it('should validate partial update with title only', () => {
    const validData = {
      title: 'Updated Title'
    };

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Updated Title');
    }
  });

  it('should validate partial update with multiple fields', () => {
    const validData = {
      title: 'Updated Title',
      description: 'New description',
      readingTime: 20
    };

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Updated Title');
      expect(result.data.readingTime).toBe(20);
    }
  });

  it('should transform type to uppercase', () => {
    const validData = {
      type: 'paper'
    };

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe('PAPER');
    }
  });

  it('should accept empty object for update', () => {
    const validData = {};

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should reject empty title if provided', () => {
    const invalidData = {
      title: ''
    };

    const result = updateContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Title is required');
    }
  });

  it('should reject invalid URL format', () => {
    const invalidData = {
      url: 'invalid-url'
    };

    const result = updateContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid URL');
    }
  });

  it('should accept empty string as URL', () => {
    const validData = {
      url: ''
    };

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('should validate all optional fields', () => {
    const validData = {
      title: 'New Title',
      description: 'New description',
      type: 'book',
      url: 'https://example.com/book',
      readingTime: 30,
      pages: 400,
      publishedDate: '2024-02-01',
      authorName: 'Jane Doe',
      domainName: 'example.com'
    };

    const result = updateContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.authorName).toBe('Jane Doe');
      expect(result.data.pages).toBe(400);
    }
  });
});

// ============================================================================
// importContentSchema Tests
// ============================================================================

describe('importContentSchema', () => {
  it('should validate ISBN list import', () => {
    const validData = {
      isbns: ['9781234567890', '9780987654321'],
      importType: 'isbn-list' as const
    };

    const result = importContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isbns).toHaveLength(2);
      expect(result.data.importType).toBe('isbn-list');
      expect(result.data.batchMode).toBe(false);
    }
  });

  it('should validate CSV import', () => {
    const validData = {
      csvContent: 'title,author,type\nBook 1,Author 1,book',
      importType: 'csv' as const
    };

    const result = importContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.csvContent).toContain('Book 1');
      expect(result.data.importType).toBe('csv');
    }
  });

  it('should default batchMode to false', () => {
    const validData = {
      csvContent: 'data',
      importType: 'csv' as const
    };

    const result = importContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.batchMode).toBe(false);
    }
  });

  it('should accept batchMode true', () => {
    const validData = {
      isbns: ['9781234567890'],
      importType: 'isbn-list' as const,
      batchMode: true
    };

    const result = importContentSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.batchMode).toBe(true);
    }
  });

  it('should reject invalid importType', () => {
    const invalidData = {
      csvContent: 'data',
      importType: 'json'
    };

    const result = importContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject missing importType', () => {
    const invalidData = {
      csvContent: 'data'
    };

    const result = importContentSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// searchSchema Tests
// ============================================================================

describe('searchSchema', () => {
  it('should validate basic search query', () => {
    const validData = {
      q: 'javascript'
    };

    const result = searchSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe('javascript');
    }
  });

  it('should validate search with all optional parameters', () => {
    const validData = {
      q: 'typescript',
      type: 'article',
      limit: '20',
      offset: '10'
    };

    const result = searchSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.limit).toBe(20);
      expect(result.data.offset).toBe(10);
      expect(result.data.type).toBe('article');
    }
  });

  it('should transform string limit to number', () => {
    const validData = {
      q: 'search',
      limit: '50'
    };

    const result = searchSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.limit).toBe(50);
      expect(typeof result.data.limit).toBe('number');
    }
  });

  it('should reject limit exceeding max', () => {
    const invalidData = {
      q: 'search',
      limit: '101'
    };

    const result = searchSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject negative offset', () => {
    const invalidData = {
      q: 'search',
      offset: '-5'
    };

    const result = searchSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept zero offset', () => {
    const validData = {
      q: 'search',
      offset: '0'
    };

    const result = searchSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.offset).toBe(0);
    }
  });

  it('should accept search without query', () => {
    const validData = {
      type: 'book'
    };

    const result = searchSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });
});

// ============================================================================
// extractMetadataSchema Tests
// ============================================================================

describe('extractMetadataSchema', () => {
  it('should validate URL metadata extraction', () => {
    const validData = {
      url: EXAMPLE_URL
    };

    const result = extractMetadataSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.url).toBe(EXAMPLE_URL);
    }
  });

  it('should validate with optional ISBN', () => {
    const validData = {
      url: 'https://example.com/book',
      isbn: '9781234567890'
    };

    const result = extractMetadataSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isbn).toBe('9781234567890');
    }
  });

  it('should reject invalid URL', () => {
    const invalidData = {
      url: 'not-a-url'
    };

    const result = extractMetadataSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid URL');
    }
  });

  it('should reject missing URL', () => {
    const invalidData = {
      isbn: '9781234567890'
    };

    const result = extractMetadataSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// contentResponseSchema Tests
// ============================================================================

describe('contentResponseSchema', () => {
  it('should validate minimal content response', () => {
    const validData = {
      id: 'clxxx1234567890abc',
      title: 'Sample Content',
      type: 'ARTICLE',
      createdAt: '2024-01-01T00:00:00.000Z'
    };

    const result = contentResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe('clxxx1234567890abc');
      expect(result.data.title).toBe('Sample Content');
    }
  });

  it('should validate content response with all fields', () => {
    const validData = {
      id: 'clxxx1234567890abc',
      title: 'Complete Content',
      description: 'Full description',
      type: 'BOOK',
      url: 'https://example.com/book',
      author: { id: 'clyyy1234567890abc', name: 'John Doe' },
      domain: { id: 'clzzz1234567890abc', name: 'example.com' },
      firstCatalogUser: { id: 'claaa1234567890abc', name: 'User', handle: 'user123' },
      createdAt: '2024-01-01T00:00:00.000Z',
      publishedDate: '2023-12-01T00:00:00.000Z',
      pages: 300,
      coverImage: 'https://example.com/cover.jpg'
    };

    const result = contentResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.author?.name).toBe('John Doe');
      expect(result.data.pages).toBe(300);
      expect(result.data.coverImage).toBe('https://example.com/cover.jpg');
    }
  });
});

// ============================================================================
// catalogResponseSchema Tests
// ============================================================================

describe('catalogResponseSchema', () => {
  it('should validate catalog response', () => {
    const validData = {
      content: {
        id: 'clxxx1234567890abc',
        title: 'Cataloged Item',
        type: 'BOOK',
        createdAt: '2024-01-01T00:00:00.000Z'
      },
      message: 'Content cataloged successfully'
    };

    const result = catalogResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.message).toBe('Content cataloged successfully');
      expect(result.data.content.title).toBe('Cataloged Item');
    }
  });
});

// ============================================================================
// importResponseSchema Tests
// ============================================================================

describe('importResponseSchema', () => {
  it('should validate successful import response', () => {
    const validData = {
      success: true,
      source: 'Goodreads',
      contentType: 'book' as const,
      totalItems: 100,
      imported: 95,
      failed: 5,
      errors: ['Failed to import item 1', 'Failed to import item 2'],
      readingListsCreated: ['To Read', 'Currently Reading'],
      message: 'Import completed successfully'
    };

    const result = importResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.success).toBe(true);
      expect(result.data.imported).toBe(95);
      expect(result.data.failed).toBe(5);
      expect(result.data.errors).toHaveLength(2);
      expect(result.data.readingListsCreated).toHaveLength(2);
    }
  });

  it('should validate failed import response', () => {
    const validData = {
      success: false,
      source: 'CSV',
      contentType: 'article' as const,
      totalItems: 50,
      imported: 0,
      failed: 50,
      errors: ['Invalid format'],
      readingListsCreated: [],
      message: 'Import failed'
    };

    const result = importResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.success).toBe(false);
      expect(result.data.imported).toBe(0);
    }
  });

  it('should reject invalid contentType', () => {
    const invalidData = {
      success: true,
      source: 'CSV',
      contentType: 'video',
      totalItems: 10,
      imported: 10,
      failed: 0,
      errors: [],
      readingListsCreated: [],
      message: 'Success'
    };

    const result = importResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
