import { Show } from 'solid-js';

import { typography } from '../../shared/styles/tailwind-patterns';

import { ListDetailView } from './components/ListDetailView';
import { ListForm } from './components/ListForm';
import { ListGrid } from './components/ListGrid';
import { useListManagement } from './hooks/useListManagement';

export default function ListManager() {
  const {
    lists,
    selectedListId,
    setSelectedListId,
    isCreating,
    setIsCreating,
    isEditing,
    setIsEditing,
    listFormData,
    setListFormData,
    listItems,
    searchTerm,
    setSearchTerm,
    searchResults,
    isSearching,
    selectedList,
    handleSubmitListForm,
    startEditingList,
    deleteList,
    searchForContent,
    addItemToList,
    removeItemFromList,
    formatDate
  } = useListManagement();

  return (
    <div class="space-y-6">
      <Show
        when={(() => {
          const id = selectedListId();
          return id && !isCreating() && !isEditing() ? selectedList() : null;
        })()}
        fallback={
          <>
            <ListGrid
              lists={lists()}
              onSelectList={setSelectedListId}
              onCreateNew={() => {
                setIsCreating(true);
                setSelectedListId(null);
              }}
              formatDate={formatDate}
            />
            <Show when={isCreating() || isEditing()}>
              <ListForm
                formData={listFormData()}
                setFormData={setListFormData}
                isEditing={isEditing()}
                onSubmit={handleSubmitListForm}
                onCancel={() => {
                  setIsCreating(false);
                  setIsEditing(false);
                  setListFormData({ name: '', isPublic: true });
                }}
              />
            </Show>
          </>
        }
      >
        {(list) => (
          <ListDetailView
            list={list()}
            listItems={listItems()}
            searchTerm={searchTerm()}
            setSearchTerm={setSearchTerm}
            searchResults={searchResults()}
            isSearching={isSearching()}
            onBack={() => setSelectedListId(null)}
            onEdit={startEditingList}
            onDelete={deleteList}
            onSearch={searchForContent}
            onAddItem={addItemToList}
            onRemoveItem={removeItemFromList}
            formatDate={formatDate}
          />
        )}
      </Show>

      <div class="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-lg border border-primary-200 dark:border-primary-800">
        <h3 class="font-medium text-primary-800 dark:text-primary-300 mb-2">
          Tips for Creating Great Reading Lists
        </h3>
        <div class={`${typography.smallText} space-y-2 text-primary-700 dark:text-primary-400`}>
          <p>Reading lists help you organize content and share curated collections with others.</p>
          <ul class="list-disc pl-5 space-y-1">
            <li>Create themed lists around specific topics or learning goals</li>
            <li>Set lists as public to share your collections with the community</li>
            <li>Use descriptive names to make your lists discoverable</li>
            <li>Organize items by dragging and dropping to create a reading order</li>
            <li>Add notes to items to remind yourself why they're important</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
