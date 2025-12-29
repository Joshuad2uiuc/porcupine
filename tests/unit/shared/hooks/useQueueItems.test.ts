/**
 * useQueueItems Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useQueueItems Hook
 *
 * Purpose: Test the queue items fetching hook
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useQueueItems } from '../../../../src/shared/hooks/useQueueItems';

// Mock the apiClient
vi.mock('../../../../src/api/client', () => ({
  apiClient: {
    getQueue: vi.fn(),
  },
}));

// Mock ErrorLogger
vi.mock('../../../../src/shared/utils/errorHandling', () => ({
  ErrorLogger: {
    error: vi.fn(),
    log: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

// Import mocked module for test setup
import { apiClient } from '../../../../src/api/client';

// Helper to mock the API client - cast to vi.fn for proper typing
const mockGetQueue = apiClient.getQueue as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

const mockQueueItems = [
  {
    id: 'queue-item-1',
    contentId: 'content-1',
    content: {
      id: 'content-1',
      title: 'First Queue Item',
      type: 'ARTICLE',
      author: 'Author 1',
    },
    position: 1,
    addedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'queue-item-2',
    contentId: 'content-2',
    content: {
      id: 'content-2',
      title: 'Second Queue Item',
      type: 'BOOK',
      author: { name: 'Author 2', id: 'auth-2' },
      pages: 250,
    },
    position: 2,
    addedAt: '2024-01-02T00:00:00Z',
  },
];

const mockQueueResponse = {
  items: mockQueueItems,
  itemCount: 2,
  isOwner: true,
};

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useQueueItems - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetQueue.mockResolvedValue(mockQueueResponse);
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useQueueItems();
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as false initially (immediate fetch not started yet)', () => {
    createRoot((dispose) => {
      const result = useQueueItems();
      // Note: immediate is true by default, but loading starts false before onMount
      expect(result.loading()).toBe(false);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useQueueItems();
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useQueueItems();
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });
});

// ============================================================================
// DATA FETCHING TESTS
// ============================================================================

describe('useQueueItems - Data Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetQueue.mockResolvedValue(mockQueueResponse);
  });

  test('fetches and transforms queue items when refetch is called', async() => {
    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(apiClient.getQueue).toHaveBeenCalledTimes(1);

      const items = result.items();
      expect(items).toHaveLength(2);
      expect(items[0]!.id).toBe('content-1');
      expect(items[0]!.title).toBe('First Queue Item');
      expect(items[0]!.type).toBe('article');

      dispose();
    });
  });

  test('transforms nested content correctly', async() => {
    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      const items = result.items();
      // Second item has nested author object
      expect(items[1]!.author).toEqual({ name: 'Author 2', id: 'auth-2' });
      expect(items[1]!.pages).toBe(250);

      dispose();
    });
  });
});

// ============================================================================
// METADATA ACCESSOR TESTS
// ============================================================================

describe('useQueueItems - Queue Metadata', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('itemCount returns count from API response', async() => {
    mockGetQueue.mockResolvedValue(mockQueueResponse);

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.itemCount()).toBe(2);

      dispose();
    });
  });

  test('itemCount falls back to items length when not in response', async() => {
    mockGetQueue.mockResolvedValue({
      items: mockQueueItems,
      // itemCount not included
    });

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.itemCount()).toBe(2);

      dispose();
    });
  });

  test('isOwner returns true from API response', async() => {
    mockGetQueue.mockResolvedValue(mockQueueResponse);

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.isOwner()).toBe(true);

      dispose();
    });
  });

  test('isOwner defaults to true when not specified', async() => {
    mockGetQueue.mockResolvedValue({
      items: mockQueueItems,
      // isOwner not included
    });

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.isOwner()).toBe(true);

      dispose();
    });
  });

  test('isOwner returns false when explicitly set', async() => {
    mockGetQueue.mockResolvedValue({
      items: mockQueueItems,
      isOwner: false,
    });

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.isOwner()).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useQueueItems - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error on API failure', async() => {
    mockGetQueue.mockRejectedValue(new Error('Queue API error'));

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Queue API error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// EMPTY QUEUE TESTS
// ============================================================================

describe('useQueueItems - Empty Queue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('handles empty queue response', async() => {
    mockGetQueue.mockResolvedValue({
      items: [],
      itemCount: 0,
    });

    await createRoot(async(dispose) => {
      const result = useQueueItems();

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.itemCount()).toBe(0);

      dispose();
    });
  });
});
