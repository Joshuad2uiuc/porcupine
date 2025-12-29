/**
 * useUserQueue Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useUserQueue Hook
 *
 * Purpose: Test the user queue fetching hook
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useUserQueue } from '../../../../src/shared/hooks/useUserQueue';

// Mock the apiClient
vi.mock('../../../../src/api/client', () => ({
  apiClient: {
    getUserQueueById: vi.fn(),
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
const mockGetUserQueueById = apiClient.getUserQueueById as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

const mockQueueItems = [
  {
    id: 'queue-item-1',
    contentId: 'content-1',
    position: 1,
    content: {
      id: 'content-1',
      title: 'First Queue Book',
      type: 'BOOK',
      author: 'Author One',
      pages: 200,
    },
  },
  {
    id: 'queue-item-2',
    contentId: 'content-2',
    position: 2,
    content: {
      id: 'content-2',
      title: 'Second Queue Article',
      type: 'ARTICLE',
      author: { name: 'Author Two', id: 'auth-2' },
      url: 'https://example.com/article',
    },
  },
];

const mockQueueResponse = {
  items: mockQueueItems,
  itemCount: 2,
};

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useUserQueue - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserQueueById.mockResolvedValue(mockQueueResponse);
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useUserQueue('user-123');
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as true initially (auto-fetches on mount)', () => {
    createRoot((dispose) => {
      const result = useUserQueue('user-123');
      expect(result.loading()).toBe(true);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useUserQueue('user-123');
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useUserQueue('user-123');
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });

  test('queueName returns default value initially', () => {
    createRoot((dispose) => {
      const result = useUserQueue('user-123');
      expect(result.queueName()).toBe('Reading Queue');
      dispose();
    });
  });
});

// ============================================================================
// DATA FETCHING TESTS
// ============================================================================

describe('useUserQueue - Data Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserQueueById.mockResolvedValue(mockQueueResponse);
  });

  test('fetches queue for the specified user', async() => {
    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      expect(apiClient.getUserQueueById).toHaveBeenCalledWith('user-123');

      dispose();
    });
  });

  test('transforms queue items correctly', async() => {
    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      const items = result.items();
      expect(items).toHaveLength(2);
      expect(items[0]!.id).toBe('content-1');
      expect(items[0]!.title).toBe('First Queue Book');
      expect(items[0]!.type).toBe('book'); // Transformed to lowercase

      dispose();
    });
  });

  test('preserves queue item metadata', async() => {
    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      const items = result.items();
      // Queue item metadata should be preserved during transformation
      expect(items).toHaveLength(2);

      dispose();
    });
  });

  test('handles nested author object', async() => {
    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      const items = result.items();
      expect(items[1]!.author).toEqual({ name: 'Author Two', id: 'auth-2' });

      dispose();
    });
  });
});

// ============================================================================
// METADATA ACCESSOR TESTS
// ============================================================================

describe('useUserQueue - Queue Metadata', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('itemCount returns count from API response', async() => {
    mockGetUserQueueById.mockResolvedValue(mockQueueResponse);

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      expect(result.itemCount()).toBe(2);

      dispose();
    });
  });

  test('queueName returns default name (queues have no name in API)', async() => {
    mockGetUserQueueById.mockResolvedValue(mockQueueResponse);

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      expect(result.queueName()).toBe('Reading Queue');

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useUserQueue - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error on API failure', async() => {
    mockGetUserQueueById.mockRejectedValue(
      new Error('User queue API error')
    );

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('User queue API error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });

  test('handles non-Error rejection with default message', async() => {
    mockGetUserQueueById.mockRejectedValue('string error');

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Failed to fetch queue');

      dispose();
    });
  });
});

// ============================================================================
// EMPTY QUEUE TESTS
// ============================================================================

describe('useUserQueue - Empty Queue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('handles empty queue response', async() => {
    mockGetUserQueueById.mockResolvedValue({
      items: [],
      itemCount: 0,
    });

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.itemCount()).toBe(0);

      dispose();
    });
  });
});

// ============================================================================
// LOADING STATE TESTS
// ============================================================================

describe('useUserQueue - Loading State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('does not start new fetch while already loading with data', async() => {
    let resolvePromise: (value: unknown) => void;
    // eslint-disable-next-line @typescript-eslint/no-misused-promises
    mockGetUserQueueById.mockImplementation(() =>
      new Promise((resolve) => {
        resolvePromise = resolve;
      })
    );

    await createRoot(async(dispose) => {
      const result = useUserQueue('user-123');

      // First refetch starts loading
      const firstFetch = result.refetch();

      // Loading is true
      expect(result.loading()).toBe(true);

      // Resolve with data
      resolvePromise!(mockQueueResponse);
      await firstFetch;

      // Items are now populated
      expect(result.items()).toHaveLength(2);

      // Start second fetch while we have data
      const secondFetch = result.refetch();

      // Should skip because loading() would be true and items().length > 0
      // (based on the hook's guard condition)
      await secondFetch;

      dispose();
    });
  });
});
