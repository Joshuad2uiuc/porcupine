import { createSignal } from 'solid-js';

import { DEBOUNCE_DELAY_SEARCH } from '../../../shared/constants/ui';
import type { ContentData } from '../../../shared/types/content';

interface List {
  id: string;
  name: string;
  isPublic: boolean;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
  coverImage?: string;
}

// Hook for managing list CRUD operations
function useListCrud(lists: () => List[], setLists: (lists: List[] | ((prev: List[]) => List[])) => void) {
  const [selectedListId, setSelectedListId] = createSignal<string | null>(null);
  const [isCreating, setIsCreating] = createSignal(false);
  const [isEditing, setIsEditing] = createSignal(false);
  const [listFormData, setListFormData] = createSignal({
    name: '',
    isPublic: true
  });

  const selectedList = () => {
    const id = selectedListId();
    return id ? lists().find(list => list.id === id) : null;
  };

  const handleSubmitListForm = (e: Event) => {
    e.preventDefault();
    const formData = listFormData();
    const currentListId = selectedListId();

    if (isEditing() && currentListId) {
      setLists((prev) => prev.map(list =>
        list.id === currentListId ?
          { ...list, name: formData.name, isPublic: formData.isPublic, updatedAt: new Date().toISOString() } :
          list
      ));
      setIsEditing(false);
    } else {
      const newList: List = {
        id: `list-${Date.now()}`,
        name: formData.name,
        isPublic: formData.isPublic,
        itemCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setLists([...lists(), newList]);
      setSelectedListId(newList.id);
      setIsCreating(false);
    }

    setListFormData({ name: '', isPublic: true });
  };

  const startEditingList = (list: List) => {
    setListFormData({ name: list.name, isPublic: list.isPublic });
    setIsEditing(true);
  };

  const deleteList = (listId: string) => {
    setLists((prev) => prev.filter(list => list.id !== listId));
    if (selectedListId() === listId) {
      setSelectedListId(null);
    }
  };

  return {
    selectedListId,
    setSelectedListId,
    isCreating,
    setIsCreating,
    isEditing,
    setIsEditing,
    listFormData,
    setListFormData,
    selectedList,
    handleSubmitListForm,
    startEditingList,
    deleteList
  };
}

// Hook for managing list items
function useListItems(selectedListId: () => string | null, setLists: (lists: (prev: List[]) => List[]) => void) {
  const [listItems, setListItems] = createSignal<ContentData[]>([]);

  const addItemToList = (item: ContentData) => {
    if (!selectedListId() || listItems().some(listItem => listItem.id === item.id)) {
      return;
    }
    setListItems([...listItems(), item]);
    setLists((prev) => prev.map(list =>
      list.id === selectedListId() ?
        { ...list, itemCount: list.itemCount + 1, updatedAt: new Date().toISOString() } :
        list
    ));
  };

  const removeItemFromList = (itemId: string) => {
    setListItems((prev) => prev.filter(item => item.id !== itemId));
    setLists((prev) => prev.map(list =>
      list.id === selectedListId() ?
        { ...list, itemCount: list.itemCount - 1, updatedAt: new Date().toISOString() } :
        list
    ));
  };

  return { listItems, addItemToList, removeItemFromList };
}

// Hook for search functionality
function useListSearch() {
  const [searchTerm, setSearchTerm] = createSignal('');
  const [searchResults, setSearchResults] = createSignal<ContentData[]>([]);
  const [isSearching, setIsSearching] = createSignal(false);

  const searchForContent = () => {
    if (!searchTerm() || searchTerm().length < 2) {return;}
    setIsSearching(true);
    setTimeout(() => {
      const results: ContentData[] = [];
      setSearchResults(results);
      setIsSearching(false);
    }, DEBOUNCE_DELAY_SEARCH);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
  };

  return {
    searchTerm,
    setSearchTerm,
    searchResults,
    isSearching,
    searchForContent,
    clearSearch
  };
}

// Main hook combining all list management functionality
export function useListManagement() {
  const [lists, setLists] = createSignal<List[]>([
    {
      id: 'list-1',
      name: 'Machine Learning Fundamentals',
      isPublic: true,
      itemCount: 12,
      createdAt: '2023-04-12T10:30:00Z',
      updatedAt: '2023-08-25T14:15:00Z',
      coverImage: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485'
    },
    {
      id: 'list-2',
      name: 'Summer Reading 2023',
      isPublic: false,
      itemCount: 8,
      createdAt: '2023-05-20T09:45:00Z',
      updatedAt: '2023-07-15T11:30:00Z'
    },
    {
      id: 'list-3',
      name: 'Product Management Resources',
      isPublic: true,
      itemCount: 15,
      createdAt: '2023-01-05T15:20:00Z',
      updatedAt: '2023-09-01T16:10:00Z',
      coverImage: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0'
    }
  ]);

  const crud = useListCrud(lists, setLists);
  const items = useListItems(crud.selectedListId, setLists);
  const search = useListSearch();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const addItemToList = (item: ContentData) => {
    items.addItemToList(item);
    search.clearSearch();
  };

  return {
    lists,
    ...crud,
    listItems: items.listItems,
    addItemToList,
    removeItemFromList: items.removeItemFromList,
    ...search,
    formatDate
  };
}
