/**
 * Queue Actions for Content Store
 *
 * Actions related to reading queue management including:
 * - Managing queues and queue items
 * - Queue state management (loading, errors)
 * - Queue item reordering
 * - Async operations for loading queue data
 */

import type { Queue, QueueItem, QueueState } from '../../types';

type WritableDraft<T> = T;

export interface QueueActions {
  setQueue: (queue: Queue) => void;
  setQueueItems: (items: QueueItem[]) => void;
  addToQueue: (item: QueueItem) => void;
  removeFromQueue: (contentId: string) => void;
  setQueueItemsOrder: (items: QueueItem[]) => void;
  reorderQueueItems: (fromIndex: number, toIndex: number) => Promise<void>;
  setQueuesLoading: (loading: boolean) => void;
  setQueuesError: (error: string | null) => void;
  setQueueItemsLoading: (loading: boolean) => void;
  setQueueItemsError: (error: string | null) => void;
  setReorderMode: (enabled: boolean) => void;
  loadQueue: (userId: string | null) => Promise<void>;
  loadQueueItems: (userId: string) => Promise<void>;
}

interface QueueStoreState {
  queues: QueueState;
}

/**
 * Creates queue CRUD actions (simplified for single queue per user)
 */
function createQueueCrudActions(
  set: (fn: (state: WritableDraft<QueueStoreState>) => void) => void
): Pick<QueueActions, 'setQueue'> {
  return {
    setQueue: (queue) => set((state) => {
      state.queues.queue = queue;
      state.queues.loading = 'success';
      state.queues.error = null;
      state.queues.lastUpdated = new Date();
    }),
  };
}

/**
 * Creates queue item management and state actions
 */
function createQueueItemActions(
  set: (fn: (state: WritableDraft<QueueStoreState>) => void) => void,
  get: () => QueueStoreState
): Pick<QueueActions,
  'setQueueItems' | 'addToQueue' | 'removeFromQueue' | 'setQueueItemsOrder' |
  'reorderQueueItems' | 'setQueuesLoading' | 'setQueuesError' |
  'setQueueItemsLoading' | 'setQueueItemsError' | 'setReorderMode'> {
  return {
    setQueueItems: (items) => set((state) => {
      state.queues.items.data = items;
      state.queues.items.loading = 'success';
      state.queues.items.error = null;
      state.queues.items.lastUpdated = new Date();
    }),

    addToQueue: (item) => set((state) => {
      if (state.queues.items.data) {
        state.queues.items.data.push(item);
      } else {
        state.queues.items.data = [item];
      }
      state.queues.items.lastUpdated = new Date();
    }),

    removeFromQueue: (contentId) => set((state) => {
      if (state.queues.items.data) {
        state.queues.items.data = state.queues.items.data.filter((i: QueueItem) => i.contentId !== contentId);
        state.queues.items.lastUpdated = new Date();
      }
    }),

    setQueueItemsOrder: (items) => set((state) => {
      state.queues.items.data = items;
      state.queues.items.lastUpdated = new Date();
    }),

    setQueuesLoading: (loading) => set((state) => {
      state.queues.loading = loading ? 'loading' : 'idle';
    }),

    setQueuesError: (error) => set((state) => {
      state.queues.error = error;
      state.queues.loading = error ? 'error' : 'idle';
    }),

    setQueueItemsLoading: (loading) => set((state) => {
      state.queues.items.loading = loading ? 'loading' : 'idle';
    }),

    setQueueItemsError: (error) => set((state) => {
      state.queues.items.error = error;
      state.queues.items.loading = error ? 'error' : 'idle';
    }),

    setReorderMode: (enabled) => set((state) => {
      state.queues.reorderMode = enabled;
    }),

    // Drag and drop reordering for queues (no queueId parameter needed)
    reorderQueueItems: async(fromIndex: number, toIndex: number) => {
      // Optimistic update first
      set((state) => {
        if (state.queues.items.data) {
          const items = [...state.queues.items.data];
          const [movedItem] = items.splice(fromIndex, 1);
          if (movedItem) {
            items.splice(toIndex, 0, movedItem);
          }

          // Update order values
          items.forEach((item, index) => {
            if (typeof item === 'object' && 'order' in item) {
              item.order = index;
            }
          });

          state.queues.items.data = items;
        }
      });

      // Then sync with server
      const { apiClient } = await import('../../../api/client');
      await apiClient.getCurrentUser();
      const direction = fromIndex < toIndex ? 'down' : 'up';

      // Get the content ID of the item that was moved
      const items = get().queues.items.data;
      const movedItem = items?.at(toIndex);
      if (movedItem) {
        const contentId = movedItem.contentId?.toString();
        const itemId = contentId ?? movedItem.id?.toString();
        if (itemId) {
          await apiClient.reorderQueueItem(itemId, direction);
        }
      }
    },
  };
}

/**
 * Creates async queue loading actions (simplified for single queue per user)
 */
function createQueueAsyncActions(
  set: (fn: (state: WritableDraft<QueueStoreState>) => void) => void
): Pick<QueueActions, 'loadQueue' | 'loadQueueItems'> {
  return {
    // Async queue operations - loads single queue for current user
    loadQueue: async(_userId: string | null = null) => {
      set((state) => {
        state.queues.loading = 'loading';
        state.queues.error = null;
      });

      const { apiClient } = await import('../../../api/client');
      // Use getUserQueue() (singular) for current user's queue with HTTP-only cookies
      const queueData = await apiClient.getUserQueue();

      set((state) => {
        state.queues.queue = queueData;
        state.queues.loading = 'success';
        state.queues.error = null;
        state.queues.lastUpdated = new Date();
      });
    },

    loadQueueItems: async(_userId: string = '') => {
      set((state) => {
        state.queues.items.loading = 'loading';
        state.queues.items.error = null;
      });

      const { apiClient } = await import('../../../api/client');
      // Get queue items - already transformed by the API service
      const queueItems = await apiClient.getUserQueueItems();

      set((state) => {
        state.queues.items.data = queueItems;
        state.queues.items.loading = 'success';
        state.queues.items.error = null;
        state.queues.items.lastUpdated = new Date();
      });
    },
  };
}

/**
 * Main function to create all queue actions
 * Combines CRUD, item management, and async actions into a unified interface
 */
export function createQueueActions(
  set: (fn: (state: WritableDraft<QueueStoreState>) => void) => void,
  get: () => QueueStoreState
): QueueActions {
  return {
    ...createQueueCrudActions(set),
    ...createQueueItemActions(set, get),
    ...createQueueAsyncActions(set),
  };
}