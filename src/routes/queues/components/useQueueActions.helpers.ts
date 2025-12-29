import { apiClient } from '../../../api/client';
import { ErrorLogger } from '../../../shared/utils/errorHandling';

/**
 * Handle reordering a queue item
 */
export async function handleQueueItemReorder(
  contentId: string,
  direction: 'up' | 'down',
  fetchData: () => Promise<void>
): Promise<void> {
  ErrorLogger.info(`Moving item ${direction}: ${contentId}`, 'QUEUE_DETAIL');
  await apiClient.reorderQueueItem(contentId, direction);
  ErrorLogger.info(`Item moved ${direction} successfully, refetching data`, 'QUEUE_DETAIL');
  await fetchData(); // Refetch data to show updated order
}

/**
 * Handle removing an item from queue
 */
export async function handleQueueItemRemoval(
  contentId: string,
  fetchData: () => Promise<void>
): Promise<void> {
  ErrorLogger.info(`Removing content ${contentId} from queue`, 'QUEUE_DETAIL');
  await apiClient.removeFromQueue(contentId);
  ErrorLogger.info('Item removed successfully, refetching data', 'QUEUE_DETAIL');
  await fetchData(); // Refetch data to show updated state
}
