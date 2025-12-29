import { createSignal } from 'solid-js';

export interface ListEditFormData {
  title: string;
  description: string;
  isPublic: boolean;
}

export function useListEditForm() {
  const [isEditModalOpen, setIsEditModalOpen] = createSignal(false);
  const [editFormData, setEditFormData] = createSignal<ListEditFormData>({
    title: '',
    description: '',
    isPublic: false
  });
  const [editFormErrors, setEditFormErrors] = createSignal<string[]>([]);

  const openEditModal = (data: ListEditFormData) => {
    setEditFormData(data);
    setEditFormErrors([]);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditFormErrors([]);
  };

  const updateFormField = (field: string, value: string | boolean) => {
    setEditFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    const errors: string[] = [];
    if (!editFormData().title.trim()) {
      errors.push('List title is required');
    }
    setEditFormErrors(errors);
    return errors.length === 0;
  };

  return {
    isEditModalOpen,
    editFormData,
    editFormErrors,
    openEditModal,
    closeEditModal,
    updateFormField,
    validateForm
  };
}
