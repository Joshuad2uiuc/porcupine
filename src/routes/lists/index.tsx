import { onMount, createSignal, createMemo, Suspense } from 'solid-js';

import { ListsService } from '../../features/lists/services/listsService';
import type { CreateListForm } from '../../features/lists/services/listsService';
import { CollectionIndex } from '../../shared/components';
import type { CollectionItem, CollectionFormData } from '../../shared/components/collections/CollectionIndex';
import { useListActions, useLists, useListsLoading } from '../../shared/stores/contentStore';
import type { ReadingList } from '../../shared/types';

interface CreateListActionsOptions {
  setIsCreateModalOpen: (value: boolean) => void;
  setIsEditModalOpen: (value: boolean) => void;
  setEditingList: (value: ReadingList | null) => void;
  setFormData: (value: CreateListForm) => void;
  setFormErrors: (value: string[]) => void;
  formData: () => CreateListForm;
  editingList: () => ReadingList | null;
  listActions: ReturnType<typeof useListActions>;
}

// Helper function to create list actions
function createListActions(options: CreateListActionsOptions) {
  const {
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setEditingList,
    setFormData,
    setFormErrors,
    formData,
    editingList,
    listActions
  } = options;

  return {
    openCreateModal: () => {
      setFormData(ListsService.getDefaultForm());
      setFormErrors([]);
      setIsCreateModalOpen(true);
    },

    closeCreateModal: () => {
      setIsCreateModalOpen(false);
      setFormData(ListsService.getDefaultForm());
      setFormErrors([]);
    },

    openEditModal: (list: ReadingList) => {
      setEditingList(list);
      setFormData({
        name: list.name,
        description: list.description ?? '',
        isPublic: list.isPublic
      });
      setFormErrors([]);
      setIsEditModalOpen(true);
    },

    closeEditModal: () => {
      setIsEditModalOpen(false);
      setEditingList(null);
      setFormData(ListsService.getDefaultForm());
      setFormErrors([]);
    },

    updateFormField: (field: keyof CreateListForm, value: string | boolean) => {
      setFormData({ ...formData(), [field]: value });
      setFormErrors([]);
    },

    handleCreateSubmit: async() => {
      const validation = ListsService.validateListForm(formData());

      if (!validation.isValid) {
        setFormErrors(validation.errors);
        return;
      }

      const newList = await ListsService.createList(formData());
      const actions = listActions();
      actions.addList(newList);
      setIsCreateModalOpen(false);
      setFormData(ListsService.getDefaultForm());
      setFormErrors([]);
    },

    handleEditSubmit: async() => {
      const validation = ListsService.validateListForm(formData());

      if (!validation.isValid) {
        setFormErrors(validation.errors);
        return;
      }

      const list = editingList();
      if (!list) {return;}

      const updatedList = await ListsService.updateList(list.id, formData());
      const actions = listActions();
      actions.updateList(list.id, updatedList);
      setIsEditModalOpen(false);
      setEditingList(null);
      setFormData(ListsService.getDefaultForm());
      setFormErrors([]);
    },

    handleDelete: async(list: ReadingList) => {
      // eslint-disable-next-line no-alert
      if (!confirm(`Are you sure you want to delete "${list.name}"? ` +
        'This action cannot be undone.')) {
        return;
      }

      await ListsService.deleteList(list.id);
      const actions = listActions();
      actions.removeList(list.id);
    }
  };
}

function ListsPageContent() {
  const listActions = useListActions();
  const lists = useLists();
  const listsLoading = useListsLoading();

  // Local state for modal management
  const [isCreateModalOpen, setIsCreateModalOpen] = createSignal(false);
  const [isEditModalOpen, setIsEditModalOpen] = createSignal(false);
  const [editingList, setEditingList] = createSignal<ReadingList | null>(null);
  const [formData, setFormData] = createSignal<CreateListForm>(ListsService.getDefaultForm());
  const [formErrors, setFormErrors] = createSignal<string[]>([]);
  const [sortBy, _setSortBy] = createSignal<'title' | 'updated' | 'created'>('updated');
  const [showPublicOnly, _setShowPublicOnly] = createSignal(false);

  // Computed filtered and sorted lists
  const filteredAndSortedLists = createMemo(() => {
    return ListsService.filterAndSortLists(lists().data ?? [], {
      sortBy: sortBy(),
      showPublicOnly: showPublicOnly()
    });
  });


  onMount(() => {
    listActions().loadLists().catch(() => {
      // Error handled by component state
    });
  });

  // Define actions inline since we're migrating away from the custom hook
  const actions = createListActions({
    setIsCreateModalOpen,
    setIsEditModalOpen,
    setEditingList,
    setFormData,
    setFormErrors,
    formData,
    editingList,
    listActions
  });

  return (
    <Suspense fallback={
      <div class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
      </div>
    }>
      <CollectionIndex
        collections={() => filteredAndSortedLists()}
        loading={() => listsLoading() === 'loading'}
        error={() => null}
        collectionType="list"
        basePath="/lists"
        isCreateModalOpen={isCreateModalOpen}
        isEditModalOpen={isEditModalOpen}
        formData={formData}
        formErrors={formErrors}
        onCreateClick={actions.openCreateModal}
        onCloseModal={actions.closeCreateModal}
        onCloseEditModal={actions.closeEditModal}
        onFormSubmit={() => {
          actions.handleCreateSubmit().catch(() => {
            // Error handled by component state
          });
        }}
        onEditSubmit={() => {
          actions.handleEditSubmit().catch(() => {
            // Error handled by component state
          });
        }}
        onFormFieldUpdate={(field: keyof CollectionFormData, value: unknown) => {
          // Map CollectionFormData fields to CreateListForm fields
          if (field === 'title') {
            // Skip title field as CreateListForm doesn't have it
            return;
          }
          if (field === 'isDefault') {
            // Skip isDefault field as CreateListForm doesn't have it
            return;
          }
          actions.updateFormField(field as keyof CreateListForm, value as string | boolean);
        }}
        formatStats={ListsService.formatListStats as (item: CollectionItem) => string}
      />
    </Suspense>
  );
}

export default function ListsPage() {
  return <ListsPageContent />;
}
