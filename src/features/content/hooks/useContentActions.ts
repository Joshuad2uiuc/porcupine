import { createSignal } from 'solid-js';

import type { ReadingStatus, ContentData } from '../../../shared/types/content';

import type { ContentStateHook } from './useContentStateRegistry';
import { fetchContentStatus } from './useContentStatusFetch';
import { useLibraryActions } from './useLibraryActions';
import { useListActions } from './useListActions';
import { useQueueActions } from './useQueueActions';
import { useReadingStatusActions } from './useReadingStatusActions';

const TOAST_DURATION_MS = 3000;
const STATUS_REFRESH_DELAY_MS = 500;

export interface ContentActionsHook {
  showToast: () => boolean;
  toastMessage: () => string;
  fetchContentStatus: () => Promise<void>;
  handleLibraryToggle: () => Promise<void>;
  handleQueueToggle: () => Promise<void>;
  handleAddToQueue: () => Promise<void>;
  handleRemoveFromQueue: () => Promise<void>;
  handleAddToList: (listId: string) => Promise<void>;
  handleRemoveFromList: (listId: string) => Promise<void>;
  handleReadingStatusUpdate: (status: ReadingStatus) => Promise<void>;
  showToastMessage: (message: string) => void;
  refreshStatus: () => Promise<void>;
}

export function useContentActions(
  item: () => ContentData,
  state: ContentStateHook,
  onLibraryRefresh?: () => void,
  onQueueRefresh?: () => void,
  onListRefresh?: () => void,
  onReadingStatusRefresh?: () => void
): ContentActionsHook {
  const [showToast, setShowToast] = createSignal(false);
  const [toastMessage, setToastMessage] = createSignal('');

  const libraryActions = useLibraryActions(item, state, onLibraryRefresh);
  const queueActions = useQueueActions(item, state, onQueueRefresh);
  const listActions = useListActions(item, state, onListRefresh);
  const readingStatusActions = useReadingStatusActions(item, state, onReadingStatusRefresh);

  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), TOAST_DURATION_MS);
  };

  const handleLibraryToggle = async() => {
    const result = await libraryActions.handleLibraryToggle();
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleQueueToggle = async() => {
    const result = await queueActions.handleQueueToggle();
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleAddToQueue = async() => {
    const result = await queueActions.handleAddToQueue();
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleRemoveFromQueue = async() => {
    const result = await queueActions.handleRemoveFromQueue();
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleAddToList = async(listId: string) => {
    const result = await listActions.handleAddToList(listId);
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleRemoveFromList = async(listId: string) => {
    const result = await listActions.handleRemoveFromList(listId);
    if (result) {
      showToastMessage(result.message);
    }
  };

  const handleReadingStatusUpdate = async(status: ReadingStatus) => {
    const result = await readingStatusActions.handleReadingStatusUpdate(status);
    showToastMessage(result.message);
  };

  return {
    showToast,
    toastMessage,
    fetchContentStatus: () => fetchContentStatus(item().id, state),
    handleLibraryToggle,
    handleQueueToggle,
    handleAddToQueue,
    handleRemoveFromQueue,
    handleAddToList,
    handleRemoveFromList,
    handleReadingStatusUpdate,
    showToastMessage,
    refreshStatus: async() => {
      setTimeout(() => {
        fetchContentStatus(item().id, state).catch(() => {
          // Error handled silently
        });
      }, STATUS_REFRESH_DELAY_MS);
    },
  };
}
