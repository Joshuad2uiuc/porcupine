
/**
 * Library Validation Schema Tests
 *
 * Comprehensive unit tests for library validation schemas.
 * Tests both success and failure cases with detailed error message validation.
 */

import { describe, it, expect } from 'vitest';

import {
  addToLibrarySchema,
  updateReadingStatusSchema,
  updateLibraryItemSchema,
  libraryItemResponseSchema,
  libraryContentIdParamSchema,
  libraryQuerySchema,
} from '~/shared/validation/schemas/library.schemas';

// ============================================================================
// addToLibrarySchema Tests
// ============================================================================

describe('addToLibrarySchema', () => {
  it('should validate correct add to library data', () => {
    const validData = {
      contentId: 'clxxx1234567890abc'
    };

    const result = addToLibrarySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validData);
    }
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      contentId: 'invalid-id'
    };

    const result = addToLibrarySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid content ID');
      expect(result.error.errors[0]!.path).toEqual(['contentId']);
    }
  });

  it('should reject missing contentId', () => {
    const invalidData = {};

    const result = addToLibrarySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });

  it('should reject empty contentId', () => {
    const invalidData = {
      contentId: ''
    };

    const result = addToLibrarySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// updateReadingStatusSchema Tests
// ============================================================================

describe('updateReadingStatusSchema', () => {
  it('should validate NONE status', () => {
    const validData = {
      status: 'NONE' as const
    };

    const result = updateReadingStatusSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('NONE');
    }
  });

  it('should validate READING status', () => {
    const validData = {
      status: 'READING' as const
    };

    const result = updateReadingStatusSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('READING');
    }
  });

  it('should validate PAUSED status', () => {
    const validData = {
      status: 'PAUSED' as const
    };

    const result = updateReadingStatusSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('PAUSED');
    }
  });

  it('should validate PARTIALLY_READ status', () => {
    const validData = {
      status: 'PARTIALLY_READ' as const
    };

    const result = updateReadingStatusSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('PARTIALLY_READ');
    }
  });

  it('should validate COMPLETED status', () => {
    const validData = {
      status: 'COMPLETED' as const
    };

    const result = updateReadingStatusSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('COMPLETED');
    }
  });

  it('should reject invalid status', () => {
    const invalidData = {
      status: 'INVALID_STATUS'
    };

    const result = updateReadingStatusSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject missing status', () => {
    const invalidData = {};

    const result = updateReadingStatusSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================================
// updateLibraryItemSchema Tests (Backward Compatibility Alias)
// ============================================================================

describe('updateLibraryItemSchema', () => {
  it('should work as alias for updateReadingStatusSchema', () => {
    const validData = {
      status: 'READING' as const
    };

    const result = updateLibraryItemSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('READING');
    }
  });

  it('should reject invalid status like updateReadingStatusSchema', () => {
    const invalidData = {
      status: 'INVALID'
    };

    const result = updateLibraryItemSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// libraryItemResponseSchema Tests
// ============================================================================

describe('libraryItemResponseSchema', () => {
  it('should validate correct library item response', () => {
    const validData = {
      id: 123,
      userId: 'clxxx1234567890abc',
      contentId: 'clyyy9876543210xyz',
      status: 'READING' as const,
      addedAt: '2024-01-15T12:30:00.000Z'
    };

    const result = libraryItemResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe(123);
      expect(result.data.userId).toBe('clxxx1234567890abc');
      expect(result.data.contentId).toBe('clyyy9876543210xyz');
      expect(result.data.status).toBe('READING');
    }
  });

  it('should reject invalid id type', () => {
    const invalidData = {
      id: 'not-a-number',
      userId: 'clxxx1234567890abc',
      contentId: 'clyyy9876543210xyz',
      status: 'READING' as const,
      addedAt: '2024-01-15T12:30:00.000Z'
    };

    const result = libraryItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid userId CUID', () => {
    const invalidData = {
      id: 123,
      userId: 'invalid-user-id',
      contentId: 'clyyy9876543210xyz',
      status: 'READING' as const,
      addedAt: '2024-01-15T12:30:00.000Z'
    };

    const result = libraryItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid contentId CUID', () => {
    const invalidData = {
      id: 123,
      userId: 'clxxx1234567890abc',
      contentId: 'invalid-content-id',
      status: 'READING' as const,
      addedAt: '2024-01-15T12:30:00.000Z'
    };

    const result = libraryItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid datetime format', () => {
    const invalidData = {
      id: 123,
      userId: 'clxxx1234567890abc',
      contentId: 'clyyy9876543210xyz',
      status: 'READING' as const,
      addedAt: 'not-a-date'
    };

    const result = libraryItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject missing required fields', () => {
    const invalidData = {
      id: 123
    };

    const result = libraryItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors.length).toBeGreaterThan(0);
    }
  });
});

// ============================================================================
// libraryContentIdParamSchema Tests
// ============================================================================

describe('libraryContentIdParamSchema', () => {
  it('should validate correct contentId param', () => {
    const validData = {
      contentId: 'clxxx1234567890abc'
    };

    const result = libraryContentIdParamSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe('clxxx1234567890abc');
    }
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      contentId: 'invalid-id'
    };

    const result = libraryContentIdParamSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid content ID');
      expect(result.error.errors[0]!.path).toEqual(['contentId']);
    }
  });
});

// ============================================================================
// libraryQuerySchema Tests
// ============================================================================

describe('libraryQuerySchema', () => {
  it('should validate query with all optional fields', () => {
    const validData = {
      status: 'READING',
      type: 'BOOK',
      author: 'John Doe',
      search: 'test query',
      publishedYear: '2024',
      sortBy: 'title' as const,
      sortOrder: 'asc' as const,
      page: '2',
      limit: '25'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('READING');
      expect(result.data.type).toBe('BOOK');
      expect(result.data.author).toBe('John Doe');
      expect(result.data.search).toBe('test query');
      expect(result.data.publishedYear).toBe('2024');
      expect(result.data.sortBy).toBe('title');
      expect(result.data.sortOrder).toBe('asc');
      expect(result.data.page).toBe(2);
      expect(result.data.limit).toBe(25);
    }
  });

  it('should apply default values when fields are missing', () => {
    const validData = {};

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.sortBy).toBe('addedAt');
      expect(result.data.sortOrder).toBe('desc');
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(50);
    }
  });

  it('should validate all sortBy options', () => {
    const sortByOptions = ['addedAt', 'title', 'publishedDate', 'author'] as const;

    sortByOptions.forEach(sortBy => {
      const validData = { sortBy };
      const result = libraryQuerySchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sortBy).toBe(sortBy);
      }
    });
  });

  it('should reject invalid sortBy value', () => {
    const invalidData = {
      sortBy: 'invalid'
    };

    const result = libraryQuerySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should validate both sortOrder options', () => {
    const sortOrderOptions = ['asc', 'desc'] as const;

    sortOrderOptions.forEach(sortOrder => {
      const validData = { sortOrder };
      const result = libraryQuerySchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.sortOrder).toBe(sortOrder);
      }
    });
  });

  it('should reject invalid sortOrder value', () => {
    const invalidData = {
      sortOrder: 'invalid'
    };

    const result = libraryQuerySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should transform page string to number', () => {
    const validData = {
      page: '5'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(5);
      expect(typeof result.data.page).toBe('number');
    }
  });

  it('should reject non-positive page number', () => {
    const invalidData = {
      page: '0'
    };

    const result = libraryQuerySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should transform limit string to number', () => {
    const validData = {
      limit: '30'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.limit).toBe(30);
      expect(typeof result.data.limit).toBe('number');
    }
  });

  it('should reject limit greater than 100', () => {
    const invalidData = {
      limit: '150'
    };

    const result = libraryQuerySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject non-positive limit number', () => {
    const invalidData = {
      limit: '-5'
    };

    const result = libraryQuerySchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should accept optional status filter', () => {
    const validData = {
      status: 'COMPLETED'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('COMPLETED');
    }
  });

  it('should accept optional type filter', () => {
    const validData = {
      type: 'ARTICLE'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe('ARTICLE');
    }
  });

  it('should accept optional author filter', () => {
    const validData = {
      author: 'Jane Smith'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.author).toBe('Jane Smith');
    }
  });

  it('should accept optional search query', () => {
    const validData = {
      search: 'javascript programming'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.search).toBe('javascript programming');
    }
  });

  it('should accept optional publishedYear filter', () => {
    const validData = {
      publishedYear: '2023'
    };

    const result = libraryQuerySchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.publishedYear).toBe('2023');
    }
  });
});
