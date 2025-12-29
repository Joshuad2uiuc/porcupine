import type { JSX } from 'solid-js';
import { createSignal, createMemo } from 'solid-js';

import { forms } from '../../../shared/styles/tailwind-patterns';
import { READING_STATUS_OPTIONS } from '../../../shared/types/readingStatusConfig';
import type { ContentActionsHook } from '../hooks/useContentActions';
import type { ContentStateHook } from '../hooks/useContentStateRegistry';

import type { DropdownOption } from './ActionDropdown';
import { ActionDropdown } from './ActionDropdown';


interface ContentDropdownsProps {
  state: ContentStateHook;
  actions: ContentActionsHook;
}

// Helper function to create list creation handler
function createListCreationHandler(
  state: ContentStateHook,
  actions: ContentActionsHook,
  isCreatingList: () => boolean,
  setIsCreatingList: (value: boolean) => void
) {
  return () => {
    if (isCreatingList()) {return;} // Prevent double-clicks

    setIsCreatingList(true);

    // Create a default "Reading List" when user has no lists
    (async() => {
      const { apiClient } = await import('../../../api/client');
      const newList = await apiClient.createList({
        name: 'Reading List',
        isPublic: false
      });

      // Update the available lists to include the new one BEFORE adding content
      state.setAvailableLists([newList]);

      // Add the content to the newly created list
      await actions.handleAddToList(newList.id);

      // Update list membership tracking
      state.addToListMembership(newList.id);

      // Close the dropdown after successful creation and addition
      state.setShowListDropdown(false);

      // Show success message
      actions.showToastMessage('Created "Reading List" and added content');

      setIsCreatingList(false);
    })().catch(() => {
      setIsCreatingList(false);
    });
  };
}

// Helper function to create list options
function createListOptions(
  state: ContentStateHook,
  actions: ContentActionsHook
): DropdownOption[] {
  const availableLists = state.availableLists();
  if (!Array.isArray(availableLists)) {
    return [];
  }
  return availableLists.map(list => {
    const isInThisList = state.isInSpecificList(list.id);
    return {
      id: list.id,
      label: list.name,
      icon: isInThisList ? 'x' : 'plus',
      iconColor: isInThisList ?
        `${forms.errorText} font-bold` :
        `${forms.successText}`,
      onClick: () => {
        if (isInThisList) {
          actions.handleRemoveFromList(list.id).catch(() => {});
        } else {
          actions.handleAddToList(list.id).catch(() => {});
        }
      }
    };
  });
}

// Helper function to create reading status options
function createReadingStatusOptions(
  state: ContentStateHook,
  actions: ContentActionsHook
): DropdownOption[] {
  return READING_STATUS_OPTIONS.map(option => ({
    id: option.value,
    label: option.label,
    icon: option.icon,
    iconColor: option.color,
    isSelected: state.readingStatus() === option.value,
    onClick: () => {
      actions.handleReadingStatusUpdate(option.value).catch(() => {
        // Error handled by component state
      });
      state.setShowReadingStatusDropdown(false);
    }
  }));
}

export function ContentDropdowns(props: ContentDropdownsProps): JSX.Element {
  const [isCreatingList, setIsCreatingList] = createSignal(false);

  // Memoize list options to avoid recreating array on every render
  const listOptions = createMemo(() => createListOptions(props.state, props.actions));

  // Memoize reading status options to avoid recreating array on every render
  const readingStatusOptions = createMemo(() => createReadingStatusOptions(props.state, props.actions));

  return (
    <>
      {/* List Dropdown Menu */}
      <ActionDropdown
        isOpen={props.state.showListDropdown()}
        title="Add to List"
        options={listOptions()}
        emptyState={{
          text: 'No lists available',
          action: {
            label: 'Create "Reading List"',
            loadingText: 'Creating list...',
            isLoading: isCreatingList(),
            onClick: createListCreationHandler(
              props.state,
              props.actions,
              isCreatingList,
              setIsCreatingList
            )
          }
        }}
      />

      {/* Reading Status Dropdown */}
      <ActionDropdown
        isOpen={props.state.showReadingStatusDropdown()}
        title="Reading Status"
        options={readingStatusOptions()}
        width="w-44"
      />
    </>
  );
}
