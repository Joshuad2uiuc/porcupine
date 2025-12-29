/**
 * useCurrentlyReading Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useCurrentlyReading Hook
 *
 * Purpose: Test the convenience wrapper around useReadingHistory
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useCurrentlyReading } from '../../../../src/shared/hooks/useCurrentlyReading';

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

// Type for mock API responses (simplified for testing)
interface MockStatusResponse {
  statuses: Array<{
    status: string;
    createdAt: string;
    updatedAt: string;
    content: Record<string, unknown>;
  }>;
  total: number;
}

// Helper to mock the API client with proper typing
const mockGetAllUserContentStatuses = apiClient.getAllUserContentStatuses as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

const mockReadingStatuses: MockStatusResponse['statuses'] = [
  {
    status: 'READING',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
    content: {
      id: 'content-1',
      title: 'Currently Reading Book',
      type: 'BOOK',
      author: 'Test Author',
    },
  },
];

const mockPausedStatuses: MockStatusResponse['statuses'] = [
  {
    status: 'PAUSED',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
    content: {
      id: 'content-2',
      title: 'Paused Book',
      type: 'BOOK',
      author: 'Another Author',
    },
  },
];

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useCurrentlyReading - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: [],
      total: 0,
    });
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useCurrentlyReading();
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as false initially', () => {
    createRoot((dispose) => {
      const result = useCurrentlyReading();
      expect(result.loading()).toBe(false);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useCurrentlyReading();
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useCurrentlyReading();
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });
});

// ============================================================================
// STATUS FILTERING TESTS
// ============================================================================

describe('useCurrentlyReading - Status Filtering', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('fetches both READING and PAUSED statuses', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 1 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useCurrentlyReading();

      await result.refetch();

      // Should call for both READING and PAUSED
      expect(mockGetAllUserContentStatuses).toHaveBeenCalledTimes(2);
      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        undefined,
        undefined
      );
      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'PAUSED',
        undefined,
        undefined
      );

      dispose();
    });
  });

  test('combines READING and PAUSED items', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 1 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useCurrentlyReading();

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      expect(items).toHaveLength(2);
      expect(result.total()).toBe(2);

      dispose();
    });
  });

  test('sorts combined items by updatedAt descending', async() => {
    mockGetAllUserContentStatuses
      .mockResolvedValueOnce({ statuses: mockReadingStatuses, total: 1 })
      .mockResolvedValueOnce({ statuses: mockPausedStatuses, total: 1 });

    await createRoot(async(dispose) => {
      const result = useCurrentlyReading();

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      const items = result.items();
      // content-1 (Jan 15) should come before content-2 (Jan 10)
      expect(items[0]!.id).toBe('content-1');
      expect(items[1]!.id).toBe('content-2');

      dispose();
    });
  });
});

// ============================================================================
// OPTIONS PASSTHROUGH TESTS
// ============================================================================

describe('useCurrentlyReading - Options', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: [],
      total: 0,
    });
  });

  test('passes limit option to underlying hook', async() => {
    await createRoot(async(dispose) => {
      const result = useCurrentlyReading({ limit: 5 });

      await result.refetch();

      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        5,
        undefined
      );
      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'PAUSED',
        5,
        undefined
      );

      dispose();
    });
  });

  test('passes offset option to underlying hook', async() => {
    await createRoot(async(dispose) => {
      const result = useCurrentlyReading({ offset: 10 });

      await result.refetch();

      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'READING',
        undefined,
        10
      );
      expect(mockGetAllUserContentStatuses).toHaveBeenCalledWith(
        'PAUSED',
        undefined,
        10
      );

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useCurrentlyReading - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('propagates errors from underlying hook', async() => {
    mockGetAllUserContentStatuses.mockRejectedValue(
      new Error('API failure')
    );

    await createRoot(async(dispose) => {
      const result = useCurrentlyReading();

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('API failure');

      dispose();
    });
  });
});

// ============================================================================
// EMPTY STATE TESTS
// ============================================================================

describe('useCurrentlyReading - Empty State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('handles empty response', async() => {
    mockGetAllUserContentStatuses.mockResolvedValue({
      statuses: [],
      total: 0,
    });

    await createRoot(async(dispose) => {
      const result = useCurrentlyReading();

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.total()).toBe(0);

      dispose();
    });
  });
});
