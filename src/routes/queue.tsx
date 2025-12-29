import { onMount, createEffect, createMemo, Suspense } from 'solid-js';
import type { Accessor } from 'solid-js';

import { CollectionDetail } from '../shared/components';
import type { CollectionItem } from '../shared/components/collections/CollectionDetail';
import { ErrorLogger } from '../shared/utils/errorHandling';

import { useQueueActions } from './queues/components/useQueueActions';
import { useQueueData } from './queues/components/useQueueData';

// Helper to build owner action handlers - now accepts accessor for reactivity
function buildOwnerActions(
  isOwner: Accessor<boolean>,
  handlers: {
    handleRemoveFromQueue: (contentId: string) => Promise<void>;
    handleMoveItemUp: (contentId: string) => Promise<void>;
    handleMoveItemDown: (contentId: string) => Promise<void>;
  }
) {
  if (!isOwner()) {return {};}

  return {
    onRemoveItem: (contentId: string) => handlers.handleRemoveFromQueue(contentId).catch((error_) => {
      ErrorLogger.error('Failed to remove item from queue', 'QUEUE_DETAIL', error_);
    }),
    onMoveItemUp: (contentId: string) => handlers.handleMoveItemUp(contentId).catch((error_) => {
      ErrorLogger.error('Failed to move item up', 'QUEUE_DETAIL', error_);
    }),
    onMoveItemDown: (contentId: string) => handlers.handleMoveItemDown(contentId).catch((error_) => {
      ErrorLogger.error('Failed to move item down', 'QUEUE_DETAIL', error_);
    })
  };
}

// Queue detail page content that requires authentication
function QueueDetailContent() {
  ErrorLogger.info('Queue detail component mounted', 'QUEUE_DETAIL');

  // Use custom hooks for data and actions
  const {
    queueData,
    loading,
    error,
    isOwner,
    fetchData,
    setError,
    setLoading
  } = useQueueData();

  const {
    handleRemoveFromQueue,
    handleMoveItemUp,
    handleMoveItemDown
  } = useQueueActions(queueData, isOwner, fetchData);

  onMount(() => {
    ErrorLogger.info('onMount triggered', 'QUEUE_DETAIL');
    fetchData().catch((error_) => {
      ErrorLogger.error('Failed to fetch queue data', 'QUEUE_DETAIL', error_);
      setError('Failed to load queue data');
      setLoading(false);
    });
  });

  // Track reactive state changes
  createEffect(() => {
    const currentQueueData = queueData();
    const currentItems = currentQueueData?.items ?? [];
    ErrorLogger.info(`[REACTIVE] Items length: ${currentItems.length}`, 'QUEUE_DETAIL');
  });

  // Build owner actions reactively - use createMemo to track isOwner changes
  const ownerActions = createMemo(() => buildOwnerActions(isOwner, {
    handleRemoveFromQueue,
    handleMoveItemUp,
    handleMoveItemDown
  }));

  return (
    <Suspense fallback={
      <div class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    }>
      <CollectionDetail
        collection={() => queueData() ?? null}
        items={() => (queueData()?.items ?? []) as unknown as CollectionItem[]}
        loading={loading}
        error={error}
        collectionType="queue"
        {...ownerActions()}
        onRefetch={() => {
          fetchData().catch((error_) => {
            ErrorLogger.error('Failed to refetch data', 'QUEUE_DETAIL', error_);
            setError('Failed to refresh data');
            setLoading(false);
          });
        }}
        viewContext={isOwner() ? 'owner' : 'viewer'}
      />
    </Suspense>
  );
}

// Export the page component - auth protection handled at root level
export default function QueueDetailPage() {
  return <QueueDetailContent />;
}
