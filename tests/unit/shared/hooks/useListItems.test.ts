/**
 * useListItems Hook Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: useListItems Hook
 *
 * Purpose: Test the list items fetching hook with reactive list ID
 * Testing Level: Unit (isolated hook tests with mocked dependencies)
 * Duration: < 2 seconds
 */

import { createRoot, createSignal } from 'solid-js';
import { describe, test, expect, vi, beforeEach } from 'vitest';

import { useListItems } from '../../../../src/shared/hooks/useListItems';

// Mock the apiClient
vi.mock('../../../../src/api/client', () => ({
  apiClient: {
    getList: vi.fn(),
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
// We use unknown casting because test mocks don't need to exactly match API types
const mockGetList = apiClient.getList as ReturnType<typeof vi.fn>;

// ============================================================================
// TEST DATA
// ============================================================================

// Mock list items with proper API structure (items contain nested content)
const mockListItems = [
  {
    id: 'item-1',
    listId: 'list-123',
    contentId: 'content-1',
    position: '1',
    addedAt: '2024-01-01T00:00:00Z',
    content: {
      id: 'content-1',
      title: 'First List Item',
      type: 'ARTICLE',
      author: { name: 'Author 1' },
      url: 'https://example.com/1',
    },
  },
  {
    id: 'item-2',
    listId: 'list-123',
    contentId: 'content-2',
    position: '2',
    addedAt: '2024-01-02T00:00:00Z',
    content: {
      id: 'content-2',
      title: 'Second List Item',
      type: 'BOOK',
      author: { name: 'Author 2', id: 'auth-2' },
    },
  },
  {
    id: 'item-3',
    listId: 'list-123',
    contentId: 'content-3',
    position: '3',
    addedAt: '2024-01-03T00:00:00Z',
    content: {
      id: 'content-3',
      title: 'Third List Item',
      type: 'PAPER',
      description: 'A research paper',
    },
  },
];

const mockListResponse = {
  id: 'list-123',
  items: mockListItems,
  itemCount: 3,
  name: 'My Reading List',
  isPublic: true,
};

// Helper to wait for promises
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

// ============================================================================
// INITIAL STATE TESTS
// ============================================================================

describe('useListItems - Initial State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetList.mockResolvedValue(mockListResponse);
  });

  test('returns empty items array initially', () => {
    createRoot((dispose) => {
      const result = useListItems(() => 'list-123');
      expect(result.items()).toEqual([]);
      dispose();
    });
  });

  test('returns loading as false initially', () => {
    createRoot((dispose) => {
      const result = useListItems(() => 'list-123');
      expect(result.loading()).toBe(false);
      dispose();
    });
  });

  test('returns error as null initially', () => {
    createRoot((dispose) => {
      const result = useListItems(() => 'list-123');
      expect(result.error()).toBeNull();
      dispose();
    });
  });

  test('isEmpty returns true initially', () => {
    createRoot((dispose) => {
      const result = useListItems(() => 'list-123');
      expect(result.isEmpty()).toBe(true);
      dispose();
    });
  });
});

// ============================================================================
// DATA FETCHING TESTS
// ============================================================================

describe('useListItems - Data Fetching', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetList.mockResolvedValue(mockListResponse);
  });

  test('fetches data when listId is provided', async() => {
    await createRoot(async(dispose) => {
      useListItems(() => 'list-123');

      // Allow effect to run
      await flushPromises();

      expect(apiClient.getList).toHaveBeenCalledWith('list-123');

      dispose();
    });
  });

  test('transforms list items correctly', async() => {
    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      const items = result.items();
      expect(items).toHaveLength(3);
      expect(items[0]!.id).toBe('content-1');
      expect(items[0]!.title).toBe('First List Item');
      expect(items[0]!.type).toBe('article'); // Transformed to lowercase

      dispose();
    });
  });

  test('handles nested author object', async() => {
    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      const items = result.items();
      expect(items[1]!.author).toEqual({ name: 'Author 2', id: 'auth-2' });

      dispose();
    });
  });
});

// ============================================================================
// METADATA ACCESSOR TESTS
// ============================================================================

describe('useListItems - List Metadata', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('itemCount returns count from API response', async() => {
    mockGetList.mockResolvedValue(mockListResponse);

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.itemCount()).toBe(3);

      dispose();
    });
  });

  test('itemCount falls back to items length when not in response', async() => {
    mockGetList.mockResolvedValue({
      items: mockListItems,
      // itemCount not included
    });

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.itemCount()).toBe(3);

      dispose();
    });
  });

  test('listName returns name from API response', async() => {
    mockGetList.mockResolvedValue(mockListResponse);

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.listName()).toBe('My Reading List');

      dispose();
    });
  });

  test('listName returns empty string when not specified', async() => {
    mockGetList.mockResolvedValue({
      items: mockListItems,
      // name not included
    });

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.listName()).toBe('');

      dispose();
    });
  });

  test('isPublic returns true from API response', async() => {
    mockGetList.mockResolvedValue(mockListResponse);

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.isPublic()).toBe(true);

      dispose();
    });
  });

  test('isPublic defaults to false when not specified', async() => {
    mockGetList.mockResolvedValue({
      items: mockListItems,
      // isPublic not included
    });

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.isPublic()).toBe(false);

      dispose();
    });
  });

  test('isPublic returns false when explicitly set', async() => {
    mockGetList.mockResolvedValue({
      ...mockListResponse,
      isPublic: false,
    });

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.isPublic()).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// REACTIVE LIST ID TESTS
// ============================================================================

describe('useListItems - Reactive List ID', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetList.mockResolvedValue(mockListResponse);
  });

  test('refetches when listId signal changes', async() => {
    await createRoot(async(dispose) => {
      const [listId, setListId] = createSignal('list-123');
      useListItems(listId);

      // Initial fetch
      await flushPromises();
      expect(apiClient.getList).toHaveBeenCalledWith('list-123');

      // Change list ID
      setListId('list-456');
      await flushPromises();

      expect(apiClient.getList).toHaveBeenCalledWith('list-456');
      expect(apiClient.getList).toHaveBeenCalledTimes(2);

      dispose();
    });
  });

  test('does not fetch when listId is empty', async() => {
    await createRoot(async(dispose) => {
      const [listId, setListId] = createSignal('');
      useListItems(listId);

      await flushPromises();

      // Should not fetch with empty ID
      expect(apiClient.getList).not.toHaveBeenCalled();

      // Set a valid ID
      setListId('list-123');
      await flushPromises();

      expect(apiClient.getList).toHaveBeenCalledTimes(1);

      dispose();
    });
  });
});

// ============================================================================
// ERROR HANDLING TESTS
// ============================================================================

describe('useListItems - Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('sets error on API failure', async() => {
    mockGetList.mockRejectedValue(new Error('List API error'));

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      result.refetch();
      await flushPromises();

      expect(result.error()).toBe('List API error');
      expect(result.loading()).toBe(false);

      dispose();
    });
  });
});

// ============================================================================
// EMPTY LIST TESTS
// ============================================================================

describe('useListItems - Empty List', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('handles empty list response', async() => {
    mockGetList.mockResolvedValue({
      items: [],
      itemCount: 0,
      name: 'Empty List',
    });

    await createRoot(async(dispose) => {
      const result = useListItems(() => 'list-123');

      await result.refetch();

      expect(result.items()).toEqual([]);
      expect(result.isEmpty()).toBe(true);
      expect(result.itemCount()).toBe(0);
      expect(result.listName()).toBe('Empty List');

      dispose();
    });
  });
});
