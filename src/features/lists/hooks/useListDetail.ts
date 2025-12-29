import { createSignal, createEffect } from 'solid-js';

import type { ReadingList } from '../../../shared/types';
import type { ContentData } from '../../../shared/types/content';
import { ErrorLogger } from '../../../shared/utils/errorHandling';
import { ListsService } from '../services/listsService';

export function useListDetail(listId: string) {
  ErrorLogger.info(`Hook initialized with listId: ${listId}`, 'LIST_DETAIL_HOOK');

  const [list, setList] = createSignal<ReadingList | null>(null);
  const [items, setItems] = createSignal<ContentData[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);

  const fetchListData = async() => {
    ErrorLogger.info(`fetchListData started for listId: ${listId}`, 'LIST_DETAIL_HOOK');
    if (!listId) {
      ErrorLogger.info('No listId provided, skipping fetch', 'LIST_DETAIL_HOOK');
      return;
    }

    setLoading(true);
    setError(null);

    ErrorLogger.info('Fetching list and items...', 'LIST_DETAIL_HOOK');
    const result = await ListsService.getListWithItems(listId);

    if (result.success) {
      const { list: fetchedList, items: fetchedItems } = result.data;
      ErrorLogger.info(`Data received: list=${!!fetchedList}, itemsCount=${fetchedItems.length}`, 'LIST_DETAIL_HOOK');

      setList(fetchedList);
      setItems(fetchedItems);
      ErrorLogger.info('State updated successfully', 'LIST_DETAIL_HOOK');
    } else {
      ErrorLogger.error(`Failed to fetch list: ${result.error.message}`, 'LIST_DETAIL_HOOK');
      setError(result.error.message);
    }

    setLoading(false);
    ErrorLogger.info('fetchListData completed', 'LIST_DETAIL_HOOK');
  };

  const addItem = async(contentId: string) => {
    await ListsService.addItemToList(listId, contentId);
    // Refresh the list data after addition
    await fetchListData();
  };

  const removeItem = async(contentId: string) => {
    await ListsService.removeItemFromList(listId, contentId);
    // Refresh the list data after removal
    await fetchListData();
  };

  const deleteList = async() => {
    await ListsService.deleteList(listId);
  };

  const updateList = async(updates: { title?: string; description?: string; isPublic?: boolean }) => {
    const updatedList = await ListsService.updateList(listId, updates);
    setList(updatedList);
  };

  // Auto-fetch when listId changes
  createEffect(() => {
    ErrorLogger.info(`createEffect triggered with listId: ${listId}`, 'LIST_DETAIL_HOOK');
    if (listId) {
      fetchListData().catch(() => {
        // Error handled by hook state
      });
    }
  });

  return {
    list,
    items,
    loading,
    error,
    fetchListData,
    addItem,
    removeItem,
    deleteList,
    updateList,
    refetch: fetchListData
  };
}
