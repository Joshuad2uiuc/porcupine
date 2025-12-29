import type { Accessor } from 'solid-js';

import { ErrorLogger } from '../../../shared/utils/errorHandling';

import {
  handleQueueItemReorder,
  handleQueueItemRemoval
} from './useQueueActions.helpers';
import type { QueueDisplayData } from './useQueueData';

export function useQueueActions(
  queueData: Accessor<QueueDisplayData | null>,
  isOwner: Accessor<boolean>,
  fetchData: () => Promise<void>
) {
  // Handle removing an item from queue - only for owners
  const handleRemoveFromQueue = async(contentId: string) => {
    if (!isOwner() || !queueData()) {return;}
    ErrorLogger.info(`Removing item from queue: ${contentId}`, 'QUEUE_DETAIL');
    await handleQueueItemRemoval(contentId, fetchData);
  };

  // Handle reordering items in queue - only for owners
  const handleMoveItemUp = async(contentId: string) => {
    if (!isOwner()) {return;}
    await handleQueueItemReorder(contentId, 'up', fetchData);
  };

  const handleMoveItemDown = async(contentId: string) => {
    if (!isOwner()) {return;}
    await handleQueueItemReorder(contentId, 'down', fetchData);
  };

  return {
    handleRemoveFromQueue,
    handleMoveItemUp,
    handleMoveItemDown
  };
}
