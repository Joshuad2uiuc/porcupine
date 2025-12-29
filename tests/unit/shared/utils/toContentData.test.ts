/**
 * Content Data Transformer Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 * - max-lines: Comprehensive test coverage requires extensive test cases
 */

/**
 * Unit Tests: toContentData Transformers
 *
 * Purpose: Test content data transformation functions including field normalization,
 *          collection item transformers, and UI state merging
 * Testing Level: Unit (isolated function tests)
 * Duration: < 1 second
 */

import { describe, test, expect } from 'vitest';

import {
  normalizeContentFields,
  fromRawCollectionItem,
  fromRawCollectionItems,
  type RawContentFields,
  type RawCollectionItem,
} from '../../../../src/shared/utils/toContentData';

// ============================================================================
// TEST FIXTURES
// ============================================================================

/**
 * Create a minimal valid RawContentFields object
 */
function createRawContent(overrides: Partial<RawContentFields> = {}): RawContentFields {
  return {
    id: 'content-1',
    title: 'Test Content',
    ...overrides,
  };
}

/**
 * Create a RawCollectionItem with content
 */
function createRawCollectionItem(
  contentOverrides: Partial<RawContentFields> = {},
  itemOverrides: Partial<Omit<RawCollectionItem, 'content'>> = {}
): RawCollectionItem {
  return {
    content: createRawContent(contentOverrides),
    addedAt: '2024-01-15T12:00:00Z',
    ...itemOverrides,
  };
}

// ============================================================================
// normalizeContentFields TESTS
// ============================================================================

describe('normalizeContentFields', () => {
  // ============================================================================
  // TYPE NORMALIZATION TESTS
  // ============================================================================

  describe('type normalization', () => {
    test('uses "type" field when available', () => {
      const content = createRawContent({ type: 'BOOK' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('book');
    });

    test('falls back to "contentType" when "type" is missing', () => {
      const content = createRawContent({ contentType: 'ARTICLE' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article');
    });

    test('prefers "type" over "contentType" when both present', () => {
      const content = createRawContent({ type: 'BOOK', contentType: 'ARTICLE' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('book');
    });

    test('defaults to "article" when neither type field is present', () => {
      const content = createRawContent({});
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article');
    });

    test('converts uppercase ARTICLE to lowercase', () => {
      const content = createRawContent({ type: 'ARTICLE' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article');
    });

    test('converts uppercase BOOK to lowercase', () => {
      const content = createRawContent({ type: 'BOOK' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('book');
    });

    test('converts uppercase PAPER to lowercase', () => {
      const content = createRawContent({ type: 'PAPER' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('paper');
    });

    test('converts uppercase ESSAY to lowercase', () => {
      const content = createRawContent({ type: 'ESSAY' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('essay');
    });

    test('converts uppercase BLOG to lowercase', () => {
      const content = createRawContent({ type: 'BLOG' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('blog');
    });

    test('converts uppercase MAGAZINE to lowercase', () => {
      const content = createRawContent({ type: 'MAGAZINE' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('magazine');
    });

    test('converts uppercase NEWSPAPER to lowercase', () => {
      const content = createRawContent({ type: 'NEWSPAPER' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('newspaper');
    });

    test('converts uppercase OTHER to lowercase', () => {
      const content = createRawContent({ type: 'OTHER' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('other');
    });

    test('handles mixed case type values', () => {
      const content = createRawContent({ type: 'Book' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('book');
    });

    test('handles already lowercase type values', () => {
      const content = createRawContent({ type: 'article' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article');
    });

    test('defaults to article for invalid type values', () => {
      const content = createRawContent({ type: 'PODCAST' }); // Not a valid ContentType
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article'); // Falls back to article
    });

    test('defaults to article for VIDEO type', () => {
      const content = createRawContent({ type: 'VIDEO' }); // Not a valid ContentType
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article'); // Falls back to article
    });

    test('defaults to article for completely unknown type', () => {
      const content = createRawContent({ type: 'UNKNOWN_TYPE_XYZ' });
      const result = normalizeContentFields(content);

      expect(result.type).toBe('article'); // Falls back to article
    });
  });

  // ============================================================================
  // URL NORMALIZATION TESTS
  // ============================================================================

  describe('url normalization', () => {
    test('uses "url" field when available', () => {
      const content = createRawContent({ url: 'https://example.com/article' });
      const result = normalizeContentFields(content);

      expect(result.url).toBe('https://example.com/article');
    });

    test('falls back to "contentUrl" when "url" is missing', () => {
      const content = createRawContent({ contentUrl: 'https://example.com/content' });
      const result = normalizeContentFields(content);

      expect(result.url).toBe('https://example.com/content');
    });

    test('prefers "url" over "contentUrl" when both present', () => {
      const content = createRawContent({
        url: 'https://primary.com',
        contentUrl: 'https://secondary.com'
      });
      const result = normalizeContentFields(content);

      expect(result.url).toBe('https://primary.com');
    });

    test('returns null when neither url field is present', () => {
      const content = createRawContent({});
      const result = normalizeContentFields(content);

      expect(result.url).toBeNull();
    });

    test('returns null when url is explicitly null', () => {
      const content = createRawContent({ url: null });
      const result = normalizeContentFields(content);

      expect(result.url).toBeNull();
    });
  });

  // ============================================================================
  // COVER IMAGE NORMALIZATION TESTS
  // ============================================================================

  describe('coverImage normalization', () => {
    test('uses "coverImage" field when available', () => {
      const content = createRawContent({ coverImage: 'https://example.com/cover.jpg' });
      const result = normalizeContentFields(content);

      expect(result.coverImage).toBe('https://example.com/cover.jpg');
    });

    test('falls back to "thumbnailUrl" when "coverImage" is missing', () => {
      const content = createRawContent({ thumbnailUrl: 'https://example.com/thumb.jpg' });
      const result = normalizeContentFields(content);

      expect(result.coverImage).toBe('https://example.com/thumb.jpg');
    });

    test('prefers "coverImage" over "thumbnailUrl" when both present', () => {
      const content = createRawContent({
        coverImage: 'https://example.com/cover.jpg',
        thumbnailUrl: 'https://example.com/thumb.jpg'
      });
      const result = normalizeContentFields(content);

      expect(result.coverImage).toBe('https://example.com/cover.jpg');
    });

    test('returns null when neither coverImage field is present', () => {
      const content = createRawContent({});
      const result = normalizeContentFields(content);

      expect(result.coverImage).toBeNull();
    });

    test('returns null when coverImage is explicitly null', () => {
      const content = createRawContent({ coverImage: null });
      const result = normalizeContentFields(content);

      expect(result.coverImage).toBeNull();
    });
  });

  // ============================================================================
  // DOMAIN NORMALIZATION TESTS
  // ============================================================================

  describe('domain normalization', () => {
    test('converts string domain to object format', () => {
      const content = createRawContent({ domain: 'example.com' });
      const result = normalizeContentFields(content);

      expect(result.domain).toEqual({ id: '', name: 'example.com' });
    });

    test('preserves object domain with id', () => {
      const content = createRawContent({
        domain: { id: 'domain-1', name: 'example.com' }
      });
      const result = normalizeContentFields(content);

      expect(result.domain).toEqual({ id: 'domain-1', name: 'example.com' });
    });

    test('handles object domain without id', () => {
      const content = createRawContent({
        domain: { name: 'example.com' } as { id?: string; name: string }
      });
      const result = normalizeContentFields(content);

      expect(result.domain).toEqual({ id: '', name: 'example.com' });
    });

    test('returns null when domain is missing', () => {
      const content = createRawContent({});
      const result = normalizeContentFields(content);

      expect(result.domain).toBeNull();
    });

    test('returns null when domain is null', () => {
      const content = createRawContent({ domain: null });
      const result = normalizeContentFields(content);

      expect(result.domain).toBeNull();
    });
  });

  // ============================================================================
  // AUTHOR NORMALIZATION TESTS
  // ============================================================================

  describe('author normalization', () => {
    test('preserves author with id', () => {
      const content = createRawContent({
        author: { id: 'author-1', name: 'John Doe' }
      });
      const result = normalizeContentFields(content);

      expect(result.author).toEqual({ id: 'author-1', name: 'John Doe' });
    });

    test('adds empty id when author has no id', () => {
      const content = createRawContent({
        author: { name: 'Jane Doe' } as { name: string; id?: string }
      });
      const result = normalizeContentFields(content);

      expect(result.author).toEqual({ id: '', name: 'Jane Doe' });
    });

    test('returns null when author is missing', () => {
      const content = createRawContent({});
      const result = normalizeContentFields(content);

      expect(result.author).toBeNull();
    });

    test('returns null when author is null', () => {
      const content = createRawContent({ author: null });
      const result = normalizeContentFields(content);

      expect(result.author).toBeNull();
    });
  });

  // ============================================================================
  // COMBINED FIELD VARIATIONS TEST
  // ============================================================================

  describe('combined field variations', () => {
    test('handles all field variations simultaneously', () => {
      const content: RawContentFields = {
        id: 'content-1',
        title: 'Test',
        contentType: 'PAPER', // Using contentType instead of type
        contentUrl: 'https://example.com/paper', // Using contentUrl instead of url
        thumbnailUrl: 'https://example.com/thumb.jpg', // Using thumbnailUrl instead of coverImage
        domain: 'papers.example.com', // Using string instead of object
        author: { name: 'Researcher' }, // Missing id
      };

      const result = normalizeContentFields(content);

      expect(result.type).toBe('paper');
      expect(result.url).toBe('https://example.com/paper');
      expect(result.coverImage).toBe('https://example.com/thumb.jpg');
      expect(result.domain).toEqual({ id: '', name: 'papers.example.com' });
      expect(result.author).toEqual({ id: '', name: 'Researcher' });
    });

    test('handles minimal content (id and title only)', () => {
      const content: RawContentFields = {
        id: 'minimal-1',
        title: 'Minimal Content',
      };

      const result = normalizeContentFields(content);

      expect(result.type).toBe('article'); // Default
      expect(result.url).toBeNull();
      expect(result.coverImage).toBeNull();
      expect(result.domain).toBeNull();
      expect(result.author).toBeNull();
    });
  });
});

// ============================================================================
// fromRawCollectionItem TESTS
// ============================================================================

describe('fromRawCollectionItem', () => {
  // ============================================================================
  // BASIC TRANSFORMATION TESTS
  // ============================================================================

  describe('basic transformation', () => {
    test('transforms collection item to ContentData', () => {
      const item = createRawCollectionItem({
        type: 'BOOK',
        author: { id: 'author-1', name: 'Author Name' },
        domain: 'publisher.com',
      });

      const result = fromRawCollectionItem(item);

      expect(result.id).toBe('content-1');
      expect(result.title).toBe('Test Content');
      expect(result.type).toBe('book');
      expect(result.author).toEqual({ id: 'author-1', name: 'Author Name' });
      expect(result.domain).toBe('publisher.com');
    });

    test('includes optional fields when present', () => {
      const item = createRawCollectionItem({
        description: 'A test description',
        readingTime: 10,
        pages: 200,
        publishedDate: '2024-01-15',
        firstCatalogUser: { name: 'Cataloger' },
      });

      const result = fromRawCollectionItem(item);

      expect(result.description).toBe('A test description');
      expect(result.readingTime).toBe(10);
      expect(result.pages).toBe(200);
      expect(result.publishedDate).toBe('2024-01-15');
      expect(result.firstCatalogedBy).toBe('Cataloger');
    });

    test('converts null optional fields to undefined', () => {
      const item = createRawCollectionItem({
        description: null,
        readingTime: null,
        pages: null,
        publishedDate: null,
      });

      const result = fromRawCollectionItem(item);

      expect(result.description).toBeUndefined();
      expect(result.readingTime).toBeUndefined();
      expect(result.pages).toBeUndefined();
      expect(result.publishedDate).toBeUndefined();
    });
  });

  // ============================================================================
  // UI STATE MERGING TESTS
  // ============================================================================

  describe('UI state merging', () => {
    test('applies default UI state when no uiState provided', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item);

      expect(result.inLibrary).toBe(false);
      expect(result.hasRead).toBe(false);
      expect(result.wantToRead).toBe(false);
      expect(result.readingStatus).toBeNull();
    });

    test('applies inLibrary UI state', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item, { inLibrary: true });

      expect(result.inLibrary).toBe(true);
      expect(result.hasRead).toBe(false);
      expect(result.wantToRead).toBe(false);
    });

    test('applies hasRead UI state', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item, { hasRead: true });

      expect(result.hasRead).toBe(true);
      expect(result.inLibrary).toBe(false);
      expect(result.wantToRead).toBe(false);
    });

    test('applies wantToRead UI state', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item, { wantToRead: true });

      expect(result.wantToRead).toBe(true);
      expect(result.inLibrary).toBe(false);
      expect(result.hasRead).toBe(false);
    });

    test('applies readingStatus UI state', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item, { readingStatus: 'READING' });

      expect(result.readingStatus).toBe('READING');
    });

    test('applies multiple UI states simultaneously', () => {
      const item = createRawCollectionItem();

      const result = fromRawCollectionItem(item, {
        inLibrary: true,
        hasRead: true,
        readingStatus: 'COMPLETED',
      });

      expect(result.inLibrary).toBe(true);
      expect(result.hasRead).toBe(true);
      expect(result.readingStatus).toBe('COMPLETED');
    });
  });

  // ============================================================================
  // FIELD NORMALIZATION IN COLLECTION ITEMS
  // ============================================================================

  describe('field normalization', () => {
    test('normalizes type from contentType in collection item', () => {
      const item = createRawCollectionItem({ contentType: 'MAGAZINE' });

      const result = fromRawCollectionItem(item);

      expect(result.type).toBe('magazine');
    });

    test('normalizes url from contentUrl in collection item', () => {
      const item = createRawCollectionItem({
        contentUrl: 'https://example.com/article'
      });

      const result = fromRawCollectionItem(item);

      expect(result.url).toBe('https://example.com/article');
    });

    test('normalizes coverImage from thumbnailUrl in collection item', () => {
      const item = createRawCollectionItem({
        thumbnailUrl: 'https://example.com/thumb.jpg'
      });

      const result = fromRawCollectionItem(item);

      expect(result.coverImage).toBe('https://example.com/thumb.jpg');
    });

    test('normalizes string domain to object in collection item', () => {
      const item = createRawCollectionItem({ domain: 'example.com' });

      const result = fromRawCollectionItem(item);

      expect(result.domain).toBe('example.com');
    });
  });
});

// ============================================================================
// fromRawCollectionItems TESTS
// ============================================================================

describe('fromRawCollectionItems', () => {
  // ============================================================================
  // EMPTY ARRAY TESTS
  // ============================================================================

  describe('empty arrays', () => {
    test('returns empty array for empty input', () => {
      const result = fromRawCollectionItems([]);

      expect(result).toEqual([]);
    });

    test('returns empty array with UI state for empty input', () => {
      const result = fromRawCollectionItems([], { inLibrary: true });

      expect(result).toEqual([]);
    });
  });

  // ============================================================================
  // BATCH TRANSFORMATION TESTS
  // ============================================================================

  describe('batch transformation', () => {
    test('transforms multiple items', () => {
      const items = [
        createRawCollectionItem({ type: 'BOOK' }, { position: '1' }),
        createRawCollectionItem({ type: 'ARTICLE' }, { position: '2' }),
        createRawCollectionItem({ type: 'PAPER' }, { position: '3' }),
      ];

      // Assign unique IDs
      items[0]!.content.id = 'content-1';
      items[1]!.content.id = 'content-2';
      items[2]!.content.id = 'content-3';

      const result = fromRawCollectionItems(items);

      expect(result).toHaveLength(3);
      expect(result[0]!.type).toBe('book');
      expect(result[1]!.type).toBe('article');
      expect(result[2]!.type).toBe('paper');
    });

    test('applies UI state to all items', () => {
      const items = [
        createRawCollectionItem(),
        createRawCollectionItem(),
      ];

      items[0]!.content.id = 'content-1';
      items[1]!.content.id = 'content-2';

      const result = fromRawCollectionItems(items, { wantToRead: true });

      expect(result).toHaveLength(2);
      expect(result[0]!.wantToRead).toBe(true);
      expect(result[1]!.wantToRead).toBe(true);
    });

    test('preserves item order', () => {
      const items = [
        createRawCollectionItem({ type: 'BOOK' }),
        createRawCollectionItem({ type: 'ARTICLE' }),
        createRawCollectionItem({ type: 'PAPER' }),
      ];

      items[0]!.content.id = 'first';
      items[0]!.content.title = 'First';
      items[1]!.content.id = 'second';
      items[1]!.content.title = 'Second';
      items[2]!.content.id = 'third';
      items[2]!.content.title = 'Third';

      const result = fromRawCollectionItems(items);

      expect(result[0]!.id).toBe('first');
      expect(result[1]!.id).toBe('second');
      expect(result[2]!.id).toBe('third');
    });
  });

  // ============================================================================
  // UI STATE APPLICATION TESTS
  // ============================================================================

  describe('UI state application', () => {
    test('applies library UI state to all items', () => {
      const items = [
        createRawCollectionItem(),
        createRawCollectionItem(),
      ];

      const result = fromRawCollectionItems(items, { inLibrary: true });

      result.forEach((item) => {
        expect(item.inLibrary).toBe(true);
      });
    });

    test('applies queue UI state (wantToRead) to all items', () => {
      const items = [
        createRawCollectionItem(),
        createRawCollectionItem(),
      ];

      const result = fromRawCollectionItems(items, { wantToRead: true });

      result.forEach((item) => {
        expect(item.wantToRead).toBe(true);
      });
    });

    test('applies reading status to all items', () => {
      const items = [
        createRawCollectionItem(),
        createRawCollectionItem(),
      ];

      const result = fromRawCollectionItems(items, { readingStatus: 'READING' });

      result.forEach((item) => {
        expect(item.readingStatus).toBe('READING');
      });
    });

    test('applies combined UI state to all items', () => {
      const items = [
        createRawCollectionItem(),
        createRawCollectionItem(),
      ];

      const result = fromRawCollectionItems(items, {
        inLibrary: true,
        hasRead: false,
        wantToRead: true,
        readingStatus: null,
      });

      result.forEach((item) => {
        expect(item.inLibrary).toBe(true);
        expect(item.hasRead).toBe(false);
        expect(item.wantToRead).toBe(true);
        expect(item.readingStatus).toBeNull();
      });
    });
  });

  // ============================================================================
  // MISSING FIELDS TESTS
  // ============================================================================

  describe('missing fields handling', () => {
    test('handles items with minimal content', () => {
      const items = [
        {
          content: { id: 'minimal-1', title: 'Minimal' },
          addedAt: '2024-01-15T12:00:00Z',
        },
      ];

      const result = fromRawCollectionItems(items);

      expect(result).toHaveLength(1);
      expect(result[0]!.id).toBe('minimal-1');
      expect(result[0]!.title).toBe('Minimal');
      expect(result[0]!.type).toBe('article'); // Default type
    });

    test('handles items with null fields', () => {
      const items = [
        {
          content: {
            id: 'content-1',
            title: 'Content',
            description: null,
            url: null,
            author: null,
            domain: null,
          },
          addedAt: '2024-01-15T12:00:00Z',
        },
      ];

      const result = fromRawCollectionItems(items);

      expect(result).toHaveLength(1);
      expect(result[0]!.description).toBeUndefined();
      expect(result[0]!.url).toBeUndefined();
      expect(result[0]!.author).toBeUndefined();
      expect(result[0]!.domain).toBeUndefined();
    });
  });
});
