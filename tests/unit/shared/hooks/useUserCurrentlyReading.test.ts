/**
 * useUserCurrentlyReading Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useUserCurrentlyReading Hook
 *
 * Purpose: Test the user currently reading fetching hook
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useUserCurrentlyReading } from '../../../../src/shared/hooks/useUserCurrentlyReading';

// Mock the apiClient
vi.mock('../../../../src/api/client', () => ({
  apiClient: {
    getUserCurrentlyReading: vi.fn(),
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
const mockGetUserCurrentlyReading = apiClient.getUserCurrentlyReading as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

const mockStatuses = [
  {
    status: 'READING',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    content: {
      id: 'content-1',
      title: 'User Reading Book 1',
      type: 'BOOK',
      author: 'Author One',
      pages: 300,
    },
  },
  {
    status: 'PAUSED',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
    content: {
      id: 'content-2',
      title: 'User Paused Article',
      type: 'ARTICLE',
      author: { name: 'Author Two', id: 'auth-2' },
      url: 'https://example.com/article',
    },
  },
];

const mockResponse = {
  statuses: mockStatuses,
  total: 2,
};

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useUserCurrentlyReading - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserCurrentlyReading.mockResolvedValue(mockResponse);
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useUserCurrentlyReading('user-123');
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as true initially (auto-fetches on mount)', () => {
    createRoot((dispose) => {
      const result = useUserCurrentlyReading('user-123');
      expect(result.loading()).toBe(true);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useUserCurrentlyReading('user-123');
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useUserCurrentlyReading('user-123');
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });

  test('total returns 0 initially', () => {
    createRoot((dispose) => {
      const result = useUserCurrentlyReading('user-123');
      expect(result.total()).toBe(0);
      dispose();
    });
  });
});

// ============================================================================
// DATA FETCHING TESTS
// ============================================================================

describe('useUserCurrentlyReading - Data Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserCurrentlyReading.mockResolvedValue(mockResponse);
  });

  test('fetches currently reading for the specified user', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      expect(apiClient.getUserCurrentlyReading).toHaveBeenCalledWith('user-123');

      dispose();
    });
  });

  test('transforms status items correctly', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      expect(items).toHaveLength(2);
      expect(items[0]!.title).toBe('User Reading Book 1');
      expect(items[0]!.type).toBe('book'); // Transformed to lowercase

      dispose();
    });
  });

  test('sorts items by updatedAt descending', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      // content-1 (Jan 15) should come before content-2 (Jan 10)
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-2');

      dispose();
    });
  });

  test('handles nested author object', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      expect(items[1]!.author).toEqual({ name: 'Author Two', id: 'auth-2' });

      dispose();
    });
  });
});

// ============================================================================
// UI STATE TESTS
// ============================================================================

describe('useUserCurrentlyReading - UI State Fields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserCurrentlyReading.mockResolvedValue(mockResponse);
  });

  test('sets inLibrary to true for all items', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      expect(items[0]!.inLibrary).toBe(true);
      expect(items[1]!.inLibrary).toBe(true);

      dispose();
    });
  });

  test('sets hasRead based on COMPLETED status', async() => {
    const completedStatus = {
      status: 'COMPLETED',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-20T00:00:00Z',
      content: {
        id: 'content-3',
        title: 'Completed Book',
        type: 'BOOK',
      },
    };

    mockGetUserCurrentlyReading.mockResolvedValue({
      statuses: [completedStatus],
      total: 1,
    });

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      expect(items[0]!.hasRead).toBe(true);

      dispose();
    });
  });

  test('sets hasRead to false for non-COMPLETED statuses', async() => {
    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      // READING and PAUSED should have hasRead = false
      expect(items[0]!.hasRead).toBe(false);
      expect(items[1]!.hasRead).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// METADATA ACCESSOR TESTS
// ============================================================================

describe('useUserCurrentlyReading - Metadata', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('total returns count from API response', async() => {
    mockGetUserCurrentlyReading.mockResolvedValue(mockResponse);

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      expect(result.total()).toBe(2);

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useUserCurrentlyReading - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error on API failure', async() => {
    mockGetUserCurrentlyReading.mockRejectedValue(
      new Error('Currently reading API error')
    );

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Currently reading API error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });

  test('handles non-Error rejection with default message', async() => {
    mockGetUserCurrentlyReading.mockRejectedValue('string error');

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Failed to fetch currently reading');

      dispose();
    });
  });
});

// ============================================================================
// EMPTY STATE TESTS
// ============================================================================

describe('useUserCurrentlyReading - Empty State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('handles empty response', async() => {
    mockGetUserCurrentlyReading.mockResolvedValue({
      statuses: [],
      total: 0,
    });

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.total()).toBe(0);

      dispose();
    });
  });
});

// ============================================================================
// ITEMS WITHOUT CONTENT TESTS
// ============================================================================

describe('useUserCurrentlyReading - Items Without Content', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('filters out items without content', async() => {
    const statusesWithMissingContent = [
      mockStatuses[0],
      {
        status: 'READING',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-12T00:00:00Z',
        // content is undefined
      },
      mockStatuses[1],
    ];

    mockGetUserCurrentlyReading.mockResolvedValue({
      statuses: statusesWithMissingContent,
      total: 3,
    });

    await createRoot(async(dispose) => {
      const result = useUserCurrentlyReading('user-123');

      await result.refetch();

      const items = result.items();
      // Only 2 items should remain (items with content)
      expect(items).toHaveLength(2);
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-2');

      dispose();
    });
  });
});
