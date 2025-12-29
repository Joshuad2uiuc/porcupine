import { apiClient } from '../../../api/client';
import { handleApiCall } from '../../../shared/utils/errorHandling';

import type { ContentStateHook } from './useContentStateRegistry';
import { checkLibraryStatus, checkReadingStatus, checkIfInQueue, checkListMemberships } from './useContentStatusChecks';

export async function fetchContentStatus(contentId: string, state: ContentStateHook): Promise<void> {
  if (!contentId || state.isLoadingStatus()) {
    return;
  }

  state.setIsLoadingStatus(true);

  const currentUser = await handleApiCall(
    () => apiClient.getCurrentUser(),
    'ContentActions.fetchContentStatus.getCurrentUser'
  );

  const [libraryResult, readingStatusResult, queueResult, listResult] =
    await Promise.allSettled([
      checkLibraryStatus(currentUser.id, contentId),
      checkReadingStatus(contentId),
      checkIfInQueue(currentUser.id, contentId),
      checkListMemberships(currentUser.id, contentId),
    ]);

  const isInLibrary = libraryResult.status === 'fulfilled' ? libraryResult.value : false;
  const currentReadingStatus = readingStatusResult.status === 'fulfilled' ? readingStatusResult.value : 'NONE';
  const isInQueue = queueResult.status === 'fulfilled' ? queueResult.value : false;
  const listsContainingContent = listResult.status === 'fulfilled' ? listResult.value : new Set<string>();

  state.setInLibrary(isInLibrary);
  state.setWantToRead(isInQueue);
  state.setListMemberships(listsContainingContent);
  state.setReadingStatus(currentReadingStatus);

  state.setIsLoadingStatus(false);
}
