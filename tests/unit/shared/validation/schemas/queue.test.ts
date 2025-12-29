
/**
 * Queue Validation Schema Tests
 *
 * Comprehensive unit tests for queue validation schemas.
 * Tests both success and failure cases with detailed error message validation.
 */

import { describe, it, expect } from 'vitest';

import {
  addToQueueSchema,
  removeFromQueueSchema,
  moveQueueItemSchema,
  queueIdParamSchema,
  queueItemResponseSchema,
  queueResponseSchema,
  queueDetailResponseSchema,
} from '~/shared/validation/schemas/queue.schemas';

// Test constants
const ISO_DATETIME = '2024-01-01T00:00:00.000Z';
const ITEM_COUNT_15 = 15;
const ITEM_COUNT_30 = 30;
const CONTENT_ID_PARAM = 'clxxx1234567890abc';

// ============================================================================
// addToQueueSchema Tests
// ============================================================================

describe('addToQueueSchema', () => {
  it('should validate adding content without position', () => {
    const validData = {
      contentId: CONTENT_ID_PARAM
    };

    const result = addToQueueSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe(CONTENT_ID_PARAM);
      expect(result.data.position).toBeUndefined();
    }
  });

  it('should validate adding content with position', () => {
    const validData = {
      contentId: CONTENT_ID_PARAM,
      position: 'a0'
    };

    const result = addToQueueSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe(CONTENT_ID_PARAM);
      expect(result.data.position).toBe('a0');
    }
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      contentId: 'invalid-id'
    };

    const result = addToQueueSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid content ID');
      expect(result.error.errors[0]!.path).toEqual(['contentId']);
    }
  });

  it('should reject missing contentId', () => {
    const invalidData = {
      position: 'a0'
    };

    const result = addToQueueSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// removeFromQueueSchema Tests
// ============================================================================

describe('removeFromQueueSchema', () => {
  it('should validate removing content from queue', () => {
    const validData = {
      contentId: CONTENT_ID_PARAM
    };

    const result = removeFromQueueSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe(CONTENT_ID_PARAM);
    }
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      contentId: 'not-a-cuid'
    };

    const result = removeFromQueueSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid content ID');
      expect(result.error.errors[0]!.path).toEqual(['contentId']);
    }
  });

  it('should reject missing contentId', () => {
    const invalidData = {};

    const result = removeFromQueueSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// moveQueueItemSchema Tests
// ============================================================================

describe('moveQueueItemSchema', () => {
  it('should validate moving item up', () => {
    const validData = {
      contentId: CONTENT_ID_PARAM,
      direction: 'up' as const
    };

    const result = moveQueueItemSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe(CONTENT_ID_PARAM);
      expect(result.data.direction).toBe('up');
    }
  });

  it('should validate moving item down', () => {
    const validData = {
      contentId: CONTENT_ID_PARAM,
      direction: 'down' as const
    };

    const result = moveQueueItemSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.contentId).toBe(CONTENT_ID_PARAM);
      expect(result.data.direction).toBe('down');
    }
  });

  it('should reject invalid direction', () => {
    const invalidData = {
      contentId: CONTENT_ID_PARAM,
      direction: 'left'
    };

    const result = moveQueueItemSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      contentId: 'invalid-id',
      direction: 'up'
    };

    const result = moveQueueItemSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid content ID');
    }
  });

  it('should reject missing direction', () => {
    const invalidData = {
      contentId: CONTENT_ID_PARAM
    };

    const result = moveQueueItemSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject missing contentId', () => {
    const invalidData = {
      direction: 'up'
    };

    const result = moveQueueItemSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// queueIdParamSchema Tests
// ============================================================================

describe('queueIdParamSchema', () => {
  it('should validate valid queue ID parameter', () => {
    const validData = {
      id: CONTENT_ID_PARAM
    };

    const result = queueIdParamSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe(CONTENT_ID_PARAM);
    }
  });

  it('should reject invalid CUID format', () => {
    const invalidData = {
      id: 'invalid-queue-id'
    };

    const result = queueIdParamSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]!.message).toBe('Invalid queue ID');
      expect(result.error.errors[0]!.path).toEqual(['id']);
    }
  });

  it('should reject missing id', () => {
    const invalidData = {};

    const result = queueIdParamSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// queueItemResponseSchema Tests
// ============================================================================

describe('queueItemResponseSchema', () => {
  it('should validate queue item response', () => {
    const validData = {
      id: 1,
      queueId: CONTENT_ID_PARAM,
      contentId: 'clyyy1234567890abc',
      userId: 'clzzz1234567890abc',
      position: 'a0',
      addedAt: ISO_DATETIME
    };

    const result = queueItemResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe(1);
      expect(result.data.queueId).toBe(CONTENT_ID_PARAM);
      expect(result.data.position).toBe('a0');
    }
  });

  it('should reject non-integer id', () => {
    const invalidData = {
      id: 1.5,
      queueId: CONTENT_ID_PARAM,
      contentId: 'clyyy1234567890abc',
      userId: 'clzzz1234567890abc',
      position: 'a0',
      addedAt: ISO_DATETIME
    };

    const result = queueItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('should reject invalid datetime format', () => {
    const invalidData = {
      id: 1,
      queueId: CONTENT_ID_PARAM,
      contentId: 'clyyy1234567890abc',
      userId: 'clzzz1234567890abc',
      position: 'a0',
      addedAt: 'not-a-datetime'
    };

    const result = queueItemResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// queueResponseSchema Tests
// ============================================================================

describe('queueResponseSchema', () => {
  it('should validate queue response', () => {
    const validData = {
      id: CONTENT_ID_PARAM,
      userId: 'clyyy1234567890abc',
      createdAt: ISO_DATETIME,
      itemCount: ITEM_COUNT_15
    };

    const result = queueResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.itemCount).toBe(ITEM_COUNT_15);
    }
  });

  it('should reject non-integer itemCount', () => {
    const invalidData = {
      id: CONTENT_ID_PARAM,
      userId: 'clyyy1234567890abc',
      createdAt: ISO_DATETIME,
      itemCount: 15.5
    };

    const result = queueResponseSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});

// ============================================================================
// queueDetailResponseSchema Tests
// ============================================================================

describe('queueDetailResponseSchema', () => {
  it('should validate queue detail response with items', () => {
    const validData = {
      id: CONTENT_ID_PARAM,
      userId: 'clyyy1234567890abc',
      createdAt: ISO_DATETIME,
      user: {
        id: 'clyyy1234567890abc',
        handle: 'johndoe',
        displayName: 'John Doe'
      },
      items: [
        {
          id: 1,
          queueId: CONTENT_ID_PARAM,
          contentId: 'clzzz1234567890abc',
          userId: 'clyyy1234567890abc',
          position: 'a0',
          addedAt: ISO_DATETIME,
          content: {
            id: 'clzzz1234567890abc',
            title: 'Great Article',
            type: 'ARTICLE',
            createdAt: ISO_DATETIME,
            updatedAt: ISO_DATETIME
          }
        }
      ],
      itemCount: 1,
      isOwner: true
    };

    const result = queueDetailResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toHaveLength(1);
      expect(result.data.items[0]!.content.title).toBe('Great Article');
      expect(result.data.isOwner).toBe(true);
    }
  });

  it('should validate queue detail with optional content fields', () => {
    const validData = {
      id: CONTENT_ID_PARAM,
      userId: 'clyyy1234567890abc',
      createdAt: ISO_DATETIME,
      user: {
        id: 'clyyy1234567890abc',
        handle: 'user',
        displayName: 'User'
      },
      items: [
        {
          id: 1,
          queueId: CONTENT_ID_PARAM,
          contentId: 'clzzz1234567890abc',
          userId: 'clyyy1234567890abc',
          position: 'a0',
          addedAt: ISO_DATETIME,
          content: {
            id: 'clzzz1234567890abc',
            title: 'Book Title',
            description: 'A great book',
            type: 'BOOK',
            url: 'https://example.com/book',
            coverImage: 'https://example.com/cover.jpg',
            publishedDate: '2023-01-01T00:00:00.000Z',
            readingTime: ITEM_COUNT_30,
            createdAt: ISO_DATETIME,
            updatedAt: ISO_DATETIME,
            author: {
              id: 'claaa1234567890abc',
              name: 'Author Name'
            },
            domain: {
              id: 'clbbb1234567890abc',
              name: 'example.com'
            },
            firstCatalogUser: {
              id: 'clccc1234567890abc',
              name: 'First User',
              handle: 'firstuser'
            }
          }
        }
      ],
      itemCount: 1,
      isOwner: false
    };

    const result = queueDetailResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items[0]!.content.description).toBe('A great book');
      expect(result.data.items[0]!.content.author?.name).toBe('Author Name');
      expect(result.data.items[0]!.content.domain?.name).toBe('example.com');
      expect(result.data.isOwner).toBe(false);
    }
  });

  it('should validate empty queue detail', () => {
    const validData = {
      id: CONTENT_ID_PARAM,
      userId: 'clyyy1234567890abc',
      createdAt: ISO_DATETIME,
      user: {
        id: 'clyyy1234567890abc',
        handle: 'user',
        displayName: 'User'
      },
      items: [],
      itemCount: 0,
      isOwner: true
    };

    const result = queueDetailResponseSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toHaveLength(0);
      expect(result.data.itemCount).toBe(0);
    }
  });
});
