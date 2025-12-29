import { apiClient } from '../../../api/client';
import type { LibraryItem, QueueItem, ListItem } from '../../../shared/types';
import type { ReadingStatus } from '../../../shared/types/content';
import { handleApiCall } from '../../../shared/utils/errorHandling';

export const checkLibraryStatus = async(userId: string, contentId: string): Promise<boolean> => {
  const libraryItems = await handleApiCall(
    () => apiClient.getUserLibraryItems(userId),
    'ContentActions.checkLibraryStatus'
  );

  const libraryItem = libraryItems.find((libItem: LibraryItem) =>
    libItem.contentId === contentId || libItem.content?.id === contentId
  );
  return !!libraryItem;
};

export const checkReadingStatus = async(contentId: string): Promise<ReadingStatus> => {
  const userContentStatus = await handleApiCall(
    () => apiClient.getUserContentStatus(contentId),
    'ContentActions.checkReadingStatus'
  );

  if (userContentStatus.exists && userContentStatus.status) {
    return userContentStatus.status as ReadingStatus;
  }
  return 'NONE' as ReadingStatus;
};

export const checkIfInQueue = async(_userId: string, contentId: string): Promise<boolean> => {
  const queueItems = await handleApiCall(
    () => apiClient.getAllUserQueueItems(),
    'ContentActions.checkIfInQueue'
  );

  return queueItems.some((queueItem: QueueItem) => {
    const itemContentId = queueItem.contentId ?? queueItem.id;
    return itemContentId === contentId;
  });
};

export const checkListMemberships = async(_userId: string, contentId: string): Promise<Set<string>> => {
  const listItems = await handleApiCall(
    () => apiClient.getAllUserListItems(),
    'ContentActions.checkListMemberships'
  );

  const listsContainingContent = new Set<string>();
  listItems.forEach((listItem: ListItem) => {
    const itemContentId = listItem.contentId ?? listItem.id;
    if (itemContentId === contentId && listItem.listId) {
      listsContainingContent.add(listItem.listId);
    }
  });
  return listsContainingContent;
};
