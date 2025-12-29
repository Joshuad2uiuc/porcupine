/**
 * Reading Status Actions for Content Store
 *
 * Actions related to tracking reading status including:
 * - Managing currently reading and paused items
 * - Updating reading status for content
 * - Async operations for loading reading status data
 */

import { READING_PREVIEW_ITEMS, READING_STATUS_FETCH_LIMIT } from '../../constants/validation';
import type { ReadingStatus } from '../../types';

type WritableDraft<T> = T;

export interface ReadingStatusItem {
  status: ReadingStatus;
  createdAt: string;
  updatedAt: string;
  content: {
    id: string;
    title: string;
    url: string;
    description: string | null;
    coverImage: string | null;
    publishedDate: string | null;
    readingTime: number | null;
    type: string;
    author: {
      id: string;
      name: string;
      handle: string;
    } | null;
    domain: {
      id: string;
      name: string;
      isBlocked: boolean;
    } | null;
  };
}

export interface ReadingStatusState {
  data: ReadingStatusItem[] | null;
  loading: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  lastUpdated: Date | null;
}

export interface ReadingStatusActions {
  setReadingStatusItems: (items: ReadingStatusItem[]) => void;
  updateReadingStatusItem: (contentId: string, status: ReadingStatus) => void;
  removeReadingStatusItem: (contentId: string) => void;
  setReadingStatusLoading: (loading: boolean) => void;
  setReadingStatusError: (error: string | null) => void;
  loadReadingStatus: (userId: string | null) => Promise<void>;
}

interface ReadingStatusStoreState {
  readingStatus: ReadingStatusState;
}

export function createReadingStatusActions(
  set: (fn: (state: WritableDraft<ReadingStatusStoreState>) => void) => void
): ReadingStatusActions {
  return {
    setReadingStatusItems: (items) => set((state) => {
      // Replace entire readingStatus object to ensure subscriptions fire
      state.readingStatus = {
        data: items,
        loading: 'success',
        error: null,
        lastUpdated: new Date()
      };
    }),

    updateReadingStatusItem: (contentId, status) => {
      set((state) => {
        if (state.readingStatus.data) {
          const itemIndex = state.readingStatus.data.findIndex((i: ReadingStatusItem) => i.content.id === contentId);

          if (itemIndex !== -1 && itemIndex >= 0 && itemIndex < state.readingStatus.data.length) {
            // Item exists - update it
            const item = state.readingStatus.data.at(itemIndex);
            if (item) {
              // Create new array with updated item to ensure reference change
              const newData = [...state.readingStatus.data];
              // eslint-disable-next-line security/detect-object-injection
              newData[itemIndex] = { ...item, status, updatedAt: new Date().toISOString() };

              // Replace entire readingStatus object to trigger subscriptions
              state.readingStatus = {
                ...state.readingStatus,
                data: newData,
                lastUpdated: new Date()
              };
            }
          } else {
            // Item doesn't exist - only refresh the store if status is READING or PAUSED
            // (Otherwise it's not relevant to "Currently Reading" widget)

            if (status === 'READING' || status === 'PAUSED') {
              // Item is being moved TO currently reading - trigger a refresh

              // Just update timestamp to signal components to refresh
              state.readingStatus = {
                ...state.readingStatus,
                lastUpdated: new Date()
              };
            } else {
              // Item was removed from currently reading (changed to COMPLETED, etc.)
              // This is fine, no action needed
            }
          }
        }
      });
    },

    removeReadingStatusItem: (contentId) => set((state) => {
      if (state.readingStatus.data) {
        // Replace entire readingStatus object to ensure subscriptions fire
        state.readingStatus = {
          ...state.readingStatus,
          data: state.readingStatus.data.filter((i: ReadingStatusItem) => i.content.id !== contentId),
          lastUpdated: new Date()
        };
      }
    }),

    setReadingStatusLoading: (loading) => set((state) => {
      state.readingStatus = {
        ...state.readingStatus,
        loading: loading ? 'loading' : 'idle'
      };
    }),

    setReadingStatusError: (error) => set((state) => {
      state.readingStatus = {
        ...state.readingStatus,
        error,
        loading: error ? 'error' : 'idle'
      };
    }),

    // Async reading status operations
    loadReadingStatus: async(_userId: string | null = null) => {
      set((state) => {
        state.readingStatus.loading = 'loading';
        state.readingStatus.error = null;
      });

      const { apiClient } = await import('../../../api/client');

      // Fetch content with "READING" and "PAUSED" status, limit to READING_STATUS_FETCH_LIMIT items each
      const [readingResponse, pausedResponse] = await Promise.all([
        apiClient.getAllUserContentStatuses('READING', READING_STATUS_FETCH_LIMIT, 0),
        apiClient.getAllUserContentStatuses('PAUSED', READING_STATUS_FETCH_LIMIT, 0)
      ]);

      // Combine and sort by most recent update, then limit to READING_PREVIEW_ITEMS total items
      const combinedItems = [
        ...readingResponse.statuses,
        ...pausedResponse.statuses
      ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
       .slice(0, READING_PREVIEW_ITEMS) as ReadingStatusItem[];

      set((state) => {
        // Replace entire readingStatus object to ensure subscriptions fire
        state.readingStatus = {
          data: combinedItems,
          loading: 'success',
          error: null,
          lastUpdated: new Date()
        };
      });
    },
  };
}