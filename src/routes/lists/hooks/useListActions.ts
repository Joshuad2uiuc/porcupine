import type { Accessor } from 'solid-js';

import { apiClient } from '../../../api/client';
import { ErrorLogger } from '../../../shared/utils/errorHandling';

interface UseListActionsParams {
  listId: string;
  isOwner: Accessor<boolean>;
  onDelete: () => void;
  onRefetch: () => Promise<void>;
}

export function useListActions(params: UseListActionsParams) {
  const handleDeleteList = async() => {
    ErrorLogger.info(`Delete list clicked, isOwner: ${params.isOwner()}`, 'LIST_DETAIL');
    if (!params.isOwner()) {return;}

    // eslint-disable-next-line no-alert
    if (!window.confirm('Are you sure you want to delete this list? This action cannot be undone.')) {
      return;
    }

    ErrorLogger.info(`Deleting list: ${params.listId}`, 'LIST_DETAIL');
    params.onDelete();
  };

  const handleRemoveItem = async(contentId: string) => {
    ErrorLogger.info(`Removing item from list: ${contentId}`, 'LIST_DETAIL');
    if (!params.isOwner()) {return;}

    // eslint-disable-next-line no-alert
    if (!window.confirm('Are you sure you want to remove this item from the list?')) {
      return;
    }

    ErrorLogger.info(`Removing content ${contentId} from list ${params.listId}`, 'LIST_DETAIL');
    // Note: The actual removal is handled by the parent component's removeItem function
  };

  const handleMoveItemUp = async(contentId: string) => {
    ErrorLogger.info(`Moving item up: ${contentId}`, 'LIST_DETAIL');
    if (!params.isOwner() || !params.listId) {return;}
    await apiClient.reorderListItem(params.listId, contentId, 'up');
    ErrorLogger.info('Item moved up successfully, refetching data', 'LIST_DETAIL');
    await params.onRefetch();
  };

  const handleMoveItemDown = async(contentId: string) => {
    ErrorLogger.info(`Moving item down: ${contentId}`, 'LIST_DETAIL');
    if (!params.isOwner() || !params.listId) {return;}
    await apiClient.reorderListItem(params.listId, contentId, 'down');
    ErrorLogger.info('Item moved down successfully, refetching data', 'LIST_DETAIL');
    await params.onRefetch();
  };

  return {
    handleDeleteList,
    handleRemoveItem,
    handleMoveItemUp,
    handleMoveItemDown
  };
}
