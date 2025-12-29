import type { ReadingList } from '../../../shared/types';
import type { CreateListForm } from '../services/listsService';
import { ListsService } from '../services/listsService';

interface ListsActionsParams {
  lists: {
    get: () => ReadingList[];
    set: (lists: ReadingList[]) => void;
  };
  error: {
    set: (error: string | null) => void;
  };
  form: {
    get: () => CreateListForm;
    set: (data: CreateListForm) => void;
    setErrors: (errors: string[]) => void;
    reset: () => void;
  };
  modals: {
    setIsCreateOpen: (open: boolean) => void;
    setIsEditOpen: (open: boolean) => void;
  };
  editing: {
    get: () => ReadingList | null;
    set: (list: ReadingList | null) => void;
  };
}

export function useListsActions(params: ListsActionsParams) {
  const { lists, error, form, modals, editing } = params;
  const openCreateModal = () => {
    form.reset();
    modals.setIsCreateOpen(true);
  };

  const closeCreateModal = () => {
    modals.setIsCreateOpen(false);
    form.reset();
  };

  const openEditModal = (list: ReadingList) => {
    form.set({
      name: list.name,
      description: list.description ?? '',
      isPublic: list.isPublic
    });
    editing.set(list);
    modals.setIsEditOpen(true);
  };

  const closeEditModal = () => {
    modals.setIsEditOpen(false);
    editing.set(null);
    form.reset();
  };

  const updateFormField = (field: keyof CreateListForm, value: CreateListForm[typeof field]) => {
    form.set({ ...form.get(), [field]: value });
    // Clear errors when user starts typing
    form.setErrors([]);
  };

  const validateAndSubmit = async(isEdit: boolean = false) => {
    const validation = ListsService.validateListForm(form.get());

    if (!validation.isValid) {
      form.setErrors(validation.errors);
      return;
    }

    error.set(null);

    let updatedList: ReadingList;

    if (isEdit) {
      const editingListData = editing.get();
      if (!editingListData) {return;}

      updatedList = await ListsService.updateList(editingListData.id, form.get());

      // Update the list in the current lists
      lists.set(lists.get().map(list =>
        list.id === updatedList.id ? updatedList : list
      ));

      closeEditModal();
    } else {
      updatedList = await ListsService.createList(form.get());

      // Add the new list to the current lists
      lists.set([updatedList, ...lists.get()]);

      closeCreateModal();
    }
  };

  const handleCreateSubmit = () => validateAndSubmit(false);
  const handleEditSubmit = () => validateAndSubmit(true);

  const handleDelete = async(list: ReadingList) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Are you sure you want to delete "${list.name}"? This action cannot be undone.`)) {
      return;
    }

    error.set(null);
    await ListsService.deleteList(list.id);

    lists.set(lists.get().filter(l => l.id !== list.id));
  };

  return {
    // Modal actions
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,

    // Form actions
    updateFormField,
    handleCreateSubmit,
    handleEditSubmit,
    handleDelete
  };
}
