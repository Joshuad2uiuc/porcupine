/**
 * useContentList Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useContentList Hook
 *
 * Purpose: Test the generic content list fetching hook
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useContentList } from '../../../../src/shared/hooks/useContentList';
import type { ContentListOptions } from '../../../../src/shared/hooks/useContentList';
import type { ContentData } from '../../../../src/shared/types/content';

// Mock ErrorLogger to prevent console output during tests
vi.mock('../../../../src/shared/utils/errorHandling', () => ({
  ErrorLogger: {
    error: vi.fn(),
    log: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

// ============================================================================
// TEST DATA
// ============================================================================

const mockContentData: ContentData[] = [
  {
    id: 'content-1',
    title: 'Test Article 1',
    type: 'article',
    author: { name: 'John Doe' },
    url: 'https://example.com/article-1',
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  },
  {
    id: 'content-2',
    title: 'Test Book',
    type: 'book',
    author: { name: 'Jane Smith', id: 'author-1' },
    pages: 300,
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  },
  {
    id: 'content-3',
    title: 'Test Paper',
    type: 'paper',
    description: 'A research paper',
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  },
];

interface MockApiResponse {
  items: ContentData[];
  total: number;
}

const mockApiResponse: MockApiResponse = {
  items: mockContentData,
  total: 3,
};

// ============================================================================
// HOOK OPTION FACTORY
// ============================================================================

function createMockOptions(
  overrides: Partial<ContentListOptions<MockApiResponse>> = {}
): ContentListOptions<MockApiResponse> {
  return {
    fetcher: vi.fn().mockResolvedValue(mockApiResponse),
    transform: (data: MockApiResponse) => data.items,
    immediate: false, // Disable auto-fetch for controlled testing
    ...overrides,
  };
}

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useContentList - Initial State', () => {
  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as false initially when immediate is false', () => {
    createRoot((dispose) => {
      const options = createMockOptions({ immediate: false });
      const result = useContentList(options);

      expect(result.loading()).toBe(false);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true when no items', () => {
    createRoot((dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });

  test('rawData returns null initially', () => {
    createRoot((dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      expect(result.rawData()).toBeNull();
      dispose();
    });
  });
});

// ============================================================================
// FETCH DATA TESTS
// ============================================================================

describe('useContentList - Data Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('fetches and transforms data when refetch is called', async() => {
    await createRoot(async(dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      // Trigger fetch
      await result.refetch();

      // Verify fetcher was called
      expect(options.fetcher).toHaveBeenCalledTimes(1);

      // Verify items were returned
      const items = result.items();
      expect(items).toHaveLength(3);
      expect(items[0]!.id).toBe('content-1');
      expect(items[0]!.title).toBe('Test Article 1');
      expect(items[0]!.type).toBe('article');

      dispose();
    });
  });

  test('sets loading to true during fetch', async() => {
    await createRoot(async(dispose) => {
      let resolvePromise: (value: unknown) => void;
      const delayedFetcher = vi.fn().mockImplementation(() =>
        new Promise((resolve) => {
          resolvePromise = resolve;
        })
      );

      const options = createMockOptions({ fetcher: delayedFetcher });
      const result = useContentList(options);

      // Start fetch
      const fetchPromise = result.refetch();

      // Loading should be true
      expect(result.loading()).toBe(true);

      // Resolve the promise
      resolvePromise!(mockApiResponse);
      await fetchPromise;

      // Loading should be false after completion
      expect(result.loading()).toBe(false);

      dispose();
    });
  });

  test('stores raw data after successful fetch', async() => {
    await createRoot(async(dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      await result.refetch();

      const rawData = result.rawData() as MockApiResponse;
      expect(rawData).toBeDefined();
      expect(rawData.total).toBe(3);

      dispose();
    });
  });

  test('isEmpty returns false after fetching items', async() => {
    await createRoot(async(dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      await result.refetch();

      expect(result.isEmpty()).toBe(false);

      dispose();
    });
  });

  test('does not start new fetch while already loading', async() => {
    await createRoot(async(dispose) => {
      let resolvePromise: (value: unknown) => void;
      const delayedFetcher = vi.fn().mockImplementation(() =>
        new Promise((resolve) => {
          resolvePromise = resolve;
        })
      );

      const options = createMockOptions({ fetcher: delayedFetcher });
      const result = useContentList(options);

      // Start first fetch
      const firstFetch = result.refetch();

      // Try to start second fetch while first is in progress
      const secondFetch = result.refetch();

      // Both should be the same (second should be ignored)
      expect(delayedFetcher).toHaveBeenCalledTimes(1);

      // Resolve and wait
      resolvePromise!(mockApiResponse);
      await firstFetch;
      await secondFetch;

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

// Helper to wait for promise rejection to be processed
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('useContentList - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error message on fetch failure', async() => {
    await createRoot(async(dispose) => {
      const mockError = new Error('Network error');
      const failingFetcher = vi.fn().mockRejectedValue(mockError);

      const options = createMockOptions({ fetcher: failingFetcher });
      const result = useContentList(options);

      // Start refetch and wait for internal promise chain to settle
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Network error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });

  test('handles non-Error rejection with default message', async() => {
    await createRoot(async(dispose) => {
      const failingFetcher = vi.fn().mockRejectedValue('string error');

      const options = createMockOptions({ fetcher: failingFetcher });
      const result = useContentList(options);

      // Start refetch and wait for internal promise chain to settle
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Failed to fetch content');

      dispose();
    });
  });

  test('clears error on successful refetch after error', async() => {
    await createRoot(async(dispose) => {
      const fetcher = vi
        .fn()
        .mockRejectedValueOnce(new Error('First error'))
        .mockResolvedValueOnce(mockApiResponse);

      const options = createMockOptions({ fetcher });
      const result = useContentList(options);

      // First fetch fails
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();
      expect(result.error()).toBe('First error');

      // Second fetch succeeds
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();
      expect(result.error()).toBeNull();
      expect(result.items()).toHaveLength(3);

      dispose();
    });
  });
});

// ============================================================================
// TRANSFORMATION TESTS
// ============================================================================

describe('useContentList - Data Transformation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('uses custom transform function', async() => {
    // Define transform function outside nested callbacks to avoid max-nested-callbacks
    const transformItem = (item: ContentData) => ({
      ...item,
      title: `Transformed: ${item.title}`,
    });
    const customTransform = vi.fn((data: MockApiResponse) => data.items.map(transformItem));

    await createRoot(async(dispose) => {
      const options = createMockOptions({
        transform: customTransform,
      });
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      expect(customTransform).toHaveBeenCalledWith(mockApiResponse);
      expect(items[0]!.title).toBe('Transformed: Test Article 1');

      dispose();
    });
  });

  test('maintains default UI state fields from transform', async() => {
    await createRoot(async(dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      expect(items[0]!.inLibrary).toBe(false);
      expect(items[0]!.hasRead).toBe(false);
      expect(items[0]!.wantToRead).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// DEDUPLICATION TESTS
// ============================================================================

describe('useContentList - Deduplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('deduplicates items when deduplicate option is true', async() => {
    await createRoot(async(dispose) => {
      const duplicateItems: ContentData[] = [
        { id: 'content-1', title: 'Item 1', type: 'article', inLibrary: false, hasRead: false, wantToRead: false },
        { id: 'content-1', title: 'Item 1 Updated', type: 'article', inLibrary: false, hasRead: false, wantToRead: false },
        { id: 'content-2', title: 'Item 2', type: 'book', inLibrary: false, hasRead: false, wantToRead: false },
      ];

      const fetcher = vi.fn().mockResolvedValue({ items: duplicateItems, total: 3 });
      const options = createMockOptions({
        fetcher,
        transform: (data: MockApiResponse) => data.items,
        deduplicate: true,
      });
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      expect(items).toHaveLength(2);

      dispose();
    });
  });

  test('keeps all items when deduplicate option is false', async() => {
    await createRoot(async(dispose) => {
      const duplicateItems: ContentData[] = [
        { id: 'content-1', title: 'Item 1', type: 'article', inLibrary: false, hasRead: false, wantToRead: false },
        { id: 'content-1', title: 'Item 1 Copy', type: 'article', inLibrary: false, hasRead: false, wantToRead: false },
        { id: 'content-2', title: 'Item 2', type: 'book', inLibrary: false, hasRead: false, wantToRead: false },
      ];

      const fetcher = vi.fn().mockResolvedValue({ items: duplicateItems, total: 3 });
      const options = createMockOptions({
        fetcher,
        transform: (data: MockApiResponse) => data.items,
        deduplicate: false,
      });
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      expect(items).toHaveLength(3);

      dispose();
    });
  });
});

// ============================================================================
// SORTING TESTS
// ============================================================================

describe('useContentList - Sorting', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sorts items using provided sortBy function', async() => {
    await createRoot(async(dispose) => {
      const sortByTitle = (a: ContentData, b: ContentData) =>
        a.title.localeCompare(b.title);

      const options = createMockOptions({
        sortBy: sortByTitle,
      });
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      // Items should be sorted alphabetically by title
      expect(items[0]!.title).toBe('Test Article 1');
      expect(items[1]!.title).toBe('Test Book');
      expect(items[2]!.title).toBe('Test Paper');

      dispose();
    });
  });

  test('does not modify order when sortBy is not provided', async() => {
    await createRoot(async(dispose) => {
      const options = createMockOptions();
      const result = useContentList(options);

      await result.refetch();

      const items = result.items();
      // Items should maintain original order
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-2');
      expect(items[2]!.id).toBe('content-3');

      dispose();
    });
  });
});

// ============================================================================
// CUSTOM TRANSFORM TESTS
// ============================================================================

describe('useContentList - Custom Transform', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('uses custom transform for nested response', async() => {
    await createRoot(async(dispose) => {
      interface NestedResponse {
        data: { results: ContentData[] };
        metadata: { page: number };
      }

      const nestedResponse: NestedResponse = {
        data: {
          results: mockContentData,
        },
        metadata: { page: 1 },
      };

      const fetcher = vi.fn().mockResolvedValue(nestedResponse);
      // Use useContentList directly with custom type
      const result = useContentList<NestedResponse>({
        fetcher,
        transform: (data: NestedResponse) => data.data.results,
        immediate: false,
      });

      await result.refetch();

      expect(result.items()).toHaveLength(3);

      dispose();
    });
  });

  test('handles empty items array from transform', async() => {
    await createRoot(async(dispose) => {
      const emptyResponse = { items: [], total: 0 };
      const fetcher = vi.fn().mockResolvedValue(emptyResponse);

      const options = createMockOptions({ fetcher });
      const result = useContentList(options);

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);

      dispose();
    });
  });
});
