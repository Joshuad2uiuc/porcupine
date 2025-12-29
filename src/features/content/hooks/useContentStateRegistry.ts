import { createSignal, createMemo } from 'solid-js';

import type { ReadingStatus } from '../../../shared/types/content';
import type { Queue, List } from '../../../shared/types/lists';

export interface ContentStateData {
  // Content status
  inLibrary: boolean | undefined;
  wantToRead: boolean | undefined;
  inList: boolean | undefined;
  readingStatus: ReadingStatus | undefined;

  // Individual memberships
  listMemberships: Set<string>;

  // Loading states
  isLoadingLibrary: boolean;
  isLoadingQueue: boolean;
  isLoadingList: boolean;
  isLoadingStatus: boolean;
  isLoadingReadingStatus: boolean;

  // Dropdown states (queue uses direct toggle, no dropdown needed)
  showListDropdown: boolean;
  showReadingStatusDropdown: boolean;

  // Available options
  userQueue: Queue | null;
  availableLists: List[];
  currentLists: List[];
}

export interface ContentStateHook {
  // Content status
  inLibrary: () => boolean | undefined;
  setInLibrary: (value: boolean | undefined) => void;
  wantToRead: () => boolean | undefined;
  setWantToRead: (value: boolean | undefined) => void;
  inList: () => boolean | undefined;
  setInList: (value: boolean | undefined) => void;
  readingStatus: () => ReadingStatus | undefined;
  setReadingStatus: (value: ReadingStatus | undefined) => void;

  // Individual list memberships
  listMemberships: () => Set<string>;
  setListMemberships: (value: Set<string>) => void;
  addToListMembership: (listId: string) => void;
  removeFromListMembership: (listId: string) => void;
  isInSpecificList: (listId: string) => boolean;

  // Single queue membership
  isInQueue: () => boolean;

  // Loading states
  isLoadingLibrary: () => boolean;
  setIsLoadingLibrary: (value: boolean) => void;
  isLoadingQueue: () => boolean;
  setIsLoadingQueue: (value: boolean) => void;
  isLoadingList: () => boolean;
  setIsLoadingList: (value: boolean) => void;
  isLoadingStatus: () => boolean;
  setIsLoadingStatus: (value: boolean) => void;

  // Dropdown states (queue uses direct toggle, no dropdown needed)
  showListDropdown: () => boolean;
  setShowListDropdown: (value: boolean) => void;
  showReadingStatusDropdown: () => boolean;
  setShowReadingStatusDropdown: (value: boolean) => void;
  isLoadingReadingStatus: () => boolean;
  setIsLoadingReadingStatus: (value: boolean) => void;

  // Available options
  userQueue: () => Queue | null;
  setUserQueue: (value: Queue | null) => void;
  availableLists: () => List[];
  setAvailableLists: (value: List[]) => void;
  currentLists: () => List[];
  setCurrentLists: (value: List[]) => void;

  // Computed
  hasInitialStatus: () => boolean;

  // Cleanup
  cleanup: () => void;
}

// Type for the signals object returned by createContentStateSignals
type ContentStateSignals = Omit<ContentStateHook, 'cleanup'>;

// Global registry to store state for each content item
const contentStateRegistry = new Map<string, {
  signals: ContentStateSignals;
  refCount: number;
}>();

// Helper functions for list memberships
function createListMembershipHelpers(
  listMemberships: () => Set<string>,
  setListMemberships: (value: Set<string>) => void,
  setInList: (value: boolean | undefined) => void
) {
  const addToListMembership = (listId: string) => {
    const current = new Set(listMemberships());
    current.add(listId);
    setListMemberships(current);
    setInList(current.size > 0);
  };

  const removeFromListMembership = (listId: string) => {
    const current = new Set(listMemberships());
    current.delete(listId);
    setListMemberships(current);
    setInList(current.size > 0);
  };

  const isInSpecificList = (listId: string) => {
    return listMemberships().has(listId);
  };

  const setListMembershipsWithUpdate = (value: Set<string>) => {
    setListMemberships(value);
    setInList(value.size > 0);
  };

  return {
    addToListMembership,
    removeFromListMembership,
    isInSpecificList,
    setListMembershipsWithUpdate
  };
}

// Helper function for single queue membership
function createQueueMembershipHelper(
  wantToRead: () => boolean | undefined
) {
  const isInQueue = () => {
    return wantToRead() ?? false;
  };

  return {
    isInQueue
  };
}

function createContentStateSignals(): ContentStateSignals {
  // Content status - starts as null until fetched
  // Using null instead of undefined to satisfy linter
  const initialValue = null as unknown as undefined;
  const [inLibrary, setInLibrary] = createSignal<boolean | undefined>(initialValue);
  const [wantToRead, setWantToRead] = createSignal<boolean | undefined>(initialValue);
  const [inList, setInList] = createSignal<boolean | undefined>(initialValue);
  const [readingStatus, setReadingStatus] = createSignal<ReadingStatus | undefined>(initialValue);

  // Individual list memberships - Set of list IDs that contain this content
  const [listMemberships, setListMemberships] = createSignal<Set<string>>(new Set());

  // Loading states for API calls
  const [isLoadingLibrary, setIsLoadingLibrary] = createSignal(false);
  const [isLoadingQueue, setIsLoadingQueue] = createSignal(false);
  const [isLoadingList, setIsLoadingList] = createSignal(false);
  const [isLoadingStatus, setIsLoadingStatus] = createSignal(false);
  const [isLoadingReadingStatus, setIsLoadingReadingStatus] = createSignal(false);

  // Dropdown states (queue uses direct toggle, no dropdown needed)
  const [showListDropdown, setShowListDropdown] = createSignal(false);
  const [showReadingStatusDropdown, setShowReadingStatusDropdown] = createSignal(false);
  const [userQueue, setUserQueue] = createSignal<Queue | null>(null);
  const [availableLists, setAvailableLists] = createSignal<List[]>([]);
  const [currentLists, setCurrentLists] = createSignal<List[]>([]);

  // Create membership helpers
  const listHelpers = createListMembershipHelpers(
    listMemberships,
    setListMemberships,
    setInList
  );

  const queueHelper = createQueueMembershipHelper(
    wantToRead
  );

  // Helper to check if initial status has been loaded
  const hasInitialStatus = createMemo(() => {
    return inLibrary() != null && wantToRead() != null && inList() != null &&
      readingStatus() != null;
  });

  return {
    // Content status
    inLibrary,
    setInLibrary,
    wantToRead,
    setWantToRead,
    inList,
    setInList,
    readingStatus,
    setReadingStatus,

    // Individual list memberships
    listMemberships,
    setListMemberships: listHelpers.setListMembershipsWithUpdate,
    addToListMembership: listHelpers.addToListMembership,
    removeFromListMembership: listHelpers.removeFromListMembership,
    isInSpecificList: listHelpers.isInSpecificList,

    // Single queue membership
    isInQueue: queueHelper.isInQueue,

    // Loading states
    isLoadingLibrary,
    setIsLoadingLibrary,
    isLoadingQueue,
    setIsLoadingQueue,
    isLoadingList,
    setIsLoadingList,
    isLoadingStatus,
    setIsLoadingStatus,
    isLoadingReadingStatus,
    setIsLoadingReadingStatus,

    // Dropdown states (queue uses direct toggle, no dropdown needed)
    showListDropdown,
    setShowListDropdown,
    showReadingStatusDropdown,
    setShowReadingStatusDropdown,

    // Available options
    userQueue,
    setUserQueue,
    availableLists,
    setAvailableLists,
    currentLists,
    setCurrentLists,

    // Computed
    hasInitialStatus
  };
}

export function useContentStateForItem(itemId: string): ContentStateHook {
  // Get or create state entry for this item
  let stateEntry = contentStateRegistry.get(itemId);

  if (!stateEntry) {
    // Create new state signals for this item
    const signals = createContentStateSignals();
    stateEntry = {
      signals,
      refCount: 1
    };
    contentStateRegistry.set(itemId, stateEntry);
  } else {
    // Increment reference count
    stateEntry.refCount += 1;
  }

  const { signals } = stateEntry;

  // Cleanup function to decrement ref count and cleanup if needed
  const cleanup = () => {
    const entry = contentStateRegistry.get(itemId);
    if (entry) {
      entry.refCount -= 1;
      if (entry.refCount <= 0) {
        contentStateRegistry.delete(itemId);
      }
    }
  };

  return {
    ...signals,
    cleanup
  };
}
