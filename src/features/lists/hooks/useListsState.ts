import { createSignal, createMemo, onMount } from 'solid-js';

import type { ReadingList } from '../../../shared/types';
import { ErrorLogger } from '../../../shared/utils/errorHandling';
import type { CreateListForm } from '../services/listsService';
import { ListsService } from '../services/listsService';

export function useListsState() {
  ErrorLogger.info('Lists state hook initialized', 'LISTS_STATE_HOOK');

  const [lists, setLists] = createSignal<ReadingList[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [sortBy, setSortBy] = createSignal<'title' | 'updated' | 'created'>('updated');
  const [showPublicOnly, setShowPublicOnly] = createSignal(false);

  // Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = createSignal(false);
  const [isEditModalOpen, setIsEditModalOpen] = createSignal(false);
  const [editingList, setEditingList] = createSignal<ReadingList | null>(null);
  const [formData, setFormData] = createSignal<CreateListForm>(ListsService.getDefaultForm());
  const [formErrors, setFormErrors] = createSignal<string[]>([]);

  const loadLists = async() => {
    ErrorLogger.info('Loading lists started', 'LISTS_STATE_LOAD');
    setLoading(true);

    ErrorLogger.info('Fetching lists from service', 'LISTS_STATE_LOAD');
    const listsData = await ListsService.fetchLists();
    ErrorLogger.info(`Lists data received, count: ${listsData.length}`, 'LISTS_STATE_LOAD');

    setLists(listsData);
    setLoading(false);
    ErrorLogger.info('loadLists completed', 'LISTS_STATE_LOAD');
  };

  const filteredAndSortedLists = createMemo(() => {
    return ListsService.filterAndSortLists(lists(), {
      sortBy: sortBy(),
      showPublicOnly: showPublicOnly()
    });
  });

  const sortOptions = createMemo(() => ListsService.getSortOptions());

  onMount(() => {
    ErrorLogger.info('Lists state onMount triggered', 'LISTS_STATE_HOOK');
    loadLists().catch((error) => {
      ErrorLogger.error('Failed to load lists on mount', 'LISTS_STATE_HOOK', error);
    });
  });

  const resetForm = () => {
    setFormData(ListsService.getDefaultForm());
    setFormErrors([]);
  };

  return {
    // Data state
    lists,
    setLists,
    loading,

    // Filter state
    sortBy,
    setSortBy,
    showPublicOnly,
    setShowPublicOnly,

    // Modal state
    isCreateModalOpen,
    setIsCreateModalOpen,
    isEditModalOpen,
    setIsEditModalOpen,
    editingList,
    setEditingList,
    formData,
    setFormData,
    formErrors,
    setFormErrors,

    // Computed
    filteredAndSortedLists,
    sortOptions,

    // Actions
    loadLists,
    resetForm
  };
}
