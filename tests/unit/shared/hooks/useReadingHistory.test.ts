/**
 * useReadingHistory Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useReadingHistory Hook
 *
 * Purpose: Test the reading history fetching hook with status filtering
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useReadingHistory } from '../../../../src/shared/hooks/useReadingHistory';

// Mock the apiClient
vi.mock('../../../../src/api/client', () => ({
  apiClient: {
    getAllUserContentStatuses: vi.fn(),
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
const mockGetAllUserContentStatuses = apiClient.getAllUserContentStatuses as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

const createStatusItem = (
  id: string,
  status: string,
  title: string,
  updatedAt: string
) => ({
  status,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt,
  content: {
    id,
    title,
    type: 'ARTICLE',
    author: 'Test Author',
  },
});

const mockReadingStatuses = [
  createStatusItem('content-1', 'READING', 'Reading Item 1', '2024-01-15T00:00:00Z'),
  createStatusItem('content-2', 'READING', 'Reading Item 2', '2024-01-10T00:00:00Z'),
];

const mockPausedStatuses = [
  createStatusItem('content-3', 'PAUSED', 'Paused Item 1', '2024-01-12T00:00:00Z'),
];

const mockCompletedStatuses = [
  createStatusItem('content-4', 'COMPLETED', 'Completed Item 1', '2024-01-05T00:00:00Z'),
  createStatusItem('content-5', 'COMPLETED', 'Completed Item 2', '2024-01-08T00:00:00Z'),
];

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useReadingHistory - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: [],
      total: 0,
    });
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useReadingHistory(['READING']);
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as false initially', () => {
    createRoot((dispose) => {
      const result = useReadingHistory(['READING']);
      expect(result.loading()).toBe(false);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useReadingHistory(['READING']);
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useReadingHistory(['READING']);
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });

  test('total returns 0 initially', () => {
    createRoot((dispose) => {
      const result = useReadingHistory(['READING']);
      expect(result.total()).toBe(0);
      dispose();
    });
  });
});

// ============================================================================
// SINGLE STATUS FETCHING TESTS
// ============================================================================

describe('useReadingHistory - Single Status Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('fetches items for single status', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        undefined,
        undefined
      );
      expect(result.items()).toHaveLength(2);
      expect(result.total()).toBe(2);

      dispose();
    });
  });

  test('transforms status items correctly', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items[0]!.title).toBe('Reading Item 1');
      expect(items[0]!.type).toBe('article'); // Transformed to lowercase
      expect(items[0]!.inLibrary).toBe(true);

      dispose();
    });
  });

  test('sorts items by updatedAt descending', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      // Most recent first (content-1: Jan 15, content-2: Jan 10)
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-2');

      dispose();
    });
  });
});

// ============================================================================
// MULTIPLE STATUS FETCHING TESTS
// ============================================================================

describe('useReadingHistory - Multiple Status Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('fetches items for multiple statuses in parallel', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 2 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING', 'PAUSED']);

      await result.refetch();

      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledTimes(2);
      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        undefined,
        undefined
      );
      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'PAUSED',
        undefined,
        undefined
      );

      dispose();
    });
  });

  test('combines and sorts items from multiple statuses', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 2 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING', 'PAUSED']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items).toHaveLength(3);
      // Sorted by updatedAt: content-1 (Jan 15), content-3 (Jan 12), content-2 (Jan 10)
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-3');
      expect(items[2]!.id).toBe('content-2');

      dispose();
    });
  });

  test('sums total count from all statuses', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 2 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING', 'PAUSED']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.total()).toBe(3);

      dispose();
    });
  });
});

// ============================================================================
// DEDUPLICATION TESTS
// ============================================================================

describe('useReadingHistory - Deduplication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('deduplicates items with same content ID', async() => {
    // Same content appearing in different statuses
    const duplicateItem = createStatusItem(
      'content-1',
      'PAUSED',
      'Reading Item 1 (paused)',
      '2024-01-20T00:00:00Z'
    );

    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 2 })
      .mockResolvedValueOnce({ statuses: [duplicateItem], total: 1 });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING', 'PAUSED']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      // Should have 2 items (content-1 deduplicated, content-2 remains)
      expect(items).toHaveLength(2);
      // The duplicate should be content-1
      const content1Items = items.filter((item) => item.id === 'content-1');
      expect(content1Items).toHaveLength(1);

      dispose();
    });
  });
});

// ============================================================================
// UI STATE TESTS
// ============================================================================

describe('useReadingHistory - UI State Fields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets inLibrary to true for all items', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items[0]!.inLibrary).toBe(true);
      expect(items[1]!.inLibrary).toBe(true);

      dispose();
    });
  });

  test('sets hasRead to true for COMPLETED status', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockCompletedStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['COMPLETED']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items[0]!.hasRead).toBe(true);
      expect(items[1]!.hasRead).toBe(true);

      dispose();
    });
  });

  test('sets hasRead to false for non-COMPLETED statuses', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items[0]!.hasRead).toBe(false);
      expect(items[1]!.hasRead).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// OPTIONS TESTS
// ============================================================================

describe('useReadingHistory - Options', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: mockReadingStatuses,
      total: 2,
    });
  });

  test('passes limit option to API', async() => {
    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING'], { limit: 10 });

      await result.refetch();

      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        10,
        undefined
      );

      dispose();
    });
  });

  test('passes offset option to API', async() => {
    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING'], { offset: 5 });

      await result.refetch();

      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        undefined,
        5
      );

      dispose();
    });
  });

  test('passes both limit and offset options to API', async() => {
    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING'], { limit: 10, offset: 5 });

      await result.refetch();

      expect(apiClient.getAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        10,
        5
      );

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useReadingHistory - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error on API failure', async() => {
    mockGetAllUserContentStatuses.mockRejectedValue(
      new Error('Reading history API error')
    );

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Reading history API error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });

  test('handles non-Error rejection with default message', async() => {
    mockGetAllUserContentStatuses.mockRejectedValue('string error');

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('Failed to fetch reading history');

      dispose();
    });
  });
});

// ============================================================================
// EMPTY STATUSES TESTS
// ============================================================================

describe('useReadingHistory - Empty Statuses', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('does not fetch when statuses array is empty', async() => {
    await createRoot(async(dispose) => {
      const result = useReadingHistory([]);

      await result.refetch();

      expect(apiClient.getAllUserContentStatuses).not.toHaveBeenCalled();
      expect(result.items()).toEqual([]);

      dispose();
    });
  });

  test('handles empty response from API', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: [],
      total: 0,
    });

    await createRoot(async(dispose) => {
      const result = useReadingHistory(['READING']);

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.total()).toBe(0);

      dispose();
    });
  });
});
