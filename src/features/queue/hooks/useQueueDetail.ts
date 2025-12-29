import { createSignal, createEffect } from 'solid-js';

import { QueueService, type QueueWithContent } from '../services/queueService';

export function useQueueDetail(queueId: string) {
  const [queueData, setQueueData] = createSignal<QueueWithContent | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  const fetchQueueData = async() => {
    if (!queueId) {return;}

    setLoading(true);
    setError(null);

    const result = await QueueService.getQueueWithContent();

    if (result.success) {
      setQueueData(result.data);
    } else {
      setError(result.error.message);
      setQueueData(null);
    }

    setLoading(false);
  };

  const removeItem = async(contentId: string) => {
    await QueueService.removeItemFromQueue(contentId);
    // Refresh the queue data after removal
    await fetchQueueData();
  };

  const addItem = async(contentId: string) => {
    await QueueService.addItemToQueue(contentId);
    // Refresh the queue data after addition
    await fetchQueueData();
  };

  // Auto-fetch when queueId changes
  createEffect(() => {
    if (queueId) {
      fetchQueueData().catch(() => {
        // Error handled by hook state
      });
    }
  });

  return {
    queueData,
    loading,
    error,
    fetchQueueData,
    removeItem,
    addItem,
    refetch: fetchQueueData
  };
}
