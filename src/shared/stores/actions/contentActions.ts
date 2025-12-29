/**
 * Content Actions for Content Store
 *
 * Actions related to content catalog management including:
 * - Setting and updating content data
 * - Managing content state (loading, errors)
 * - Content filtering, sorting, and searching
 */

import type { SimpleContent, ContentState, SortState, SearchState } from '../../types';

type WritableDraft<T> = T;

type PartialWithNull<T> = {
  [P in keyof T]?: T[P] extends null ? null : T[P] | null;
};

/**
 * Helper function to clean null values from partial updates
 * Converts null values to undefined for SimpleContent compatibility
 */
function cleanNullValues(updates: PartialWithNull<SimpleContent>): Partial<SimpleContent> {
  const cleaned: Partial<SimpleContent> = {};

  if (updates.id !== null) {
    cleaned.id = updates.id;
  }
  if (updates.title !== null) {
    cleaned.title = updates.title;
  }
  if (updates.type !== null) {
    cleaned.type = updates.type;
  }
  if (updates.url !== null) {
    cleaned.url = updates.url;
  }
  if (updates.domain !== null) {
    cleaned.domain = updates.domain;
  }
  if (updates.authors !== null) {
    cleaned.authors = updates.authors;
  }
  if (updates.publishedDate !== null) {
    cleaned.publishedDate = updates.publishedDate;
  }
  if (updates.readingTime !== null) {
    cleaned.readingTime = updates.readingTime;
  }

  return cleaned;
}

/**
 * Helper function to find and update content by ID
 * Returns true if content was found and updated, false otherwise
 */
function updateContentById(
  data: SimpleContent[],
  contentId: string,
  updates: PartialWithNull<SimpleContent>
): boolean {
  const index = data.findIndex((c) => c.id === contentId);

  // Check if index is valid
  const isValidIndex = index !== -1 && index >= 0 && index < data.length;
  if (!isValidIndex) {
    return false;
  }

  const existingContent = data.at(index);
  if (!existingContent) {
    return false;
  }

  const cleanedUpdates = cleanNullValues(updates);
  // eslint-disable-next-line security/detect-object-injection
  data[index] = { ...existingContent, ...cleanedUpdates };
  return true;
}

export interface ContentActions {
  setContent: (content: SimpleContent[]) => void;
  addContent: (content: SimpleContent) => void;
  updateContent: (contentId: string, updates: PartialWithNull<SimpleContent>) => void;
  removeContent: (contentId: string) => void;
  setContentLoading: (loading: boolean) => void;
  setContentError: (error: string | null) => void;
  setContentFilters: (filters: PartialWithNull<ContentState['filters']>) => void;
  setContentSort: (sort: PartialWithNull<SortState>) => void;
  setContentSearch: (search: PartialWithNull<SearchState>) => void;
}

interface ContentStoreState {
  content: ContentState;
}

export function createContentActions(
  set: (fn: (state: WritableDraft<ContentStoreState>) => void) => void
): ContentActions {
  return {
    setContent: (content) => set((state) => {
      state.content.data = Array.isArray(content) ? content : [content];
      state.content.loading = 'success';
      state.content.error = null;
      state.content.lastUpdated = new Date();
    }),

    addContent: (content) => set((state) => {
      if (Array.isArray(state.content.data)) {
        state.content.data.unshift(content);
      } else {
        state.content.data = [content];
      }
      state.content.lastUpdated = new Date();
    }),

    updateContent: (contentId, updates) => set((state) => {
      if (Array.isArray(state.content.data)) {
        const wasUpdated = updateContentById(state.content.data, contentId, updates);
        if (wasUpdated) {
          state.content.lastUpdated = new Date();
        }
      }
    }),

    removeContent: (contentId) => set((state) => {
      if (Array.isArray(state.content.data)) {
        state.content.data = state.content.data.filter((c: SimpleContent) => c.id !== contentId);
        state.content.lastUpdated = new Date();
      }
    }),

    setContentLoading: (loading) => set((state) => {
      state.content.loading = loading ? 'loading' : 'idle';
    }),

    setContentError: (error) => set((state) => {
      state.content.error = error;
      state.content.loading = error ? 'error' : 'idle';
    }),

    setContentFilters: (filters) => set((state) => {
      Object.assign(state.content.filters, filters);
    }),

    setContentSort: (sort) => set((state) => {
      Object.assign(state.content.sort, sort);
    }),

    setContentSearch: (search) => set((state) => {
      Object.assign(state.content.search, search);
    }),
  };
}