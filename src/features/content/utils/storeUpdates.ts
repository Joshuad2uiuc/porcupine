/**
 * Store update utilities for QuickCreatePost
 */

import { apiClient } from '../../../api/client';
import type { ContentData } from '../../../shared/types';

export interface StoreUpdateActions {
  addContent: (content: ContentData) => void;
  loadReadingStatus: (userId: string) => Promise<void>;
  removeReadingStatusItem: (contentId: string) => void;
}

/**
 * Updates reading status store based on action type
 */
export async function updateReadingStatusStore(
  actionType: string,
  content: ContentData,
  actions: StoreUpdateActions
): Promise<void> {
  if (actionType === 'reading') {
    // User is posting that they're currently reading this - reload reading status store
    const user = await apiClient.getCurrentUser();
    await actions.loadReadingStatus(user.id);
  } else if (actionType === 'read') {
    // User completed reading - item should be removed from currently reading if it was there
    actions.removeReadingStatusItem(content.id);
  }
}
