import { Show, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

import { apiClient } from '../../../api/client';
import { Icon } from '../../../shared/components';
import { buttons, status, utils } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import { READING_STATUS_OPTIONS } from '../../../shared/types/readingStatusConfig';
import type { ContentActionsHook } from '../hooks/useContentActions';
import type { ContentStateHook } from '../hooks/useContentStateRegistry';

interface ContentActionButtonsProps {
  item: ContentData;
  state: ContentStateHook;
  actions: ContentActionsHook;
  readOnly?: boolean;
}

// Helper function to create dropdown handlers (for list and reading status only)
function createDropdownHandlers(
  state: ContentStateHook
) {
  const handleListDropdownOpen = async() => {
    if (!state.showListDropdown()) {
      const currentUser = await apiClient.getCurrentUser();
      const lists = await apiClient.getUserLists(currentUser.id);
      state.setAvailableLists(lists);
    }
    state.setShowListDropdown(!state.showListDropdown());
    state.setShowReadingStatusDropdown(false);
  };

  const handleReadingStatusDropdownToggle = () => {
    state.setShowReadingStatusDropdown(!state.showReadingStatusDropdown());
    state.setShowListDropdown(false);
  };

  return {
    handleListDropdownOpen,
    handleReadingStatusDropdownToggle
  };
}

// Helper function to get icon names
function getIconNames(state: ContentStateHook) {
  const libraryIconName = () => {
    const isActive = state.inLibrary() ?? false;
    return isActive ? 'bookmark-simple-red' : 'bookmark-simple';
  };
  const queueIconName = () => {
    const isActive = state.wantToRead() ?? false;
    return isActive ? 'queue-red' : 'queue';
  };
  const listIconName = () => {
    const isActive = state.inList() ?? false;
    return isActive ? 'list-red' : 'list';
  };
  const readingStatusIconName = () => {
    const currentStatus = state.readingStatus() ?? 'NONE';
    const statusOption = READING_STATUS_OPTIONS.find(
      option => option.value === currentStatus
    );
    return statusOption?.icon ?? 'circle';
  };
  const readingStatusIconColor = () => {
    const currentStatus = state.readingStatus() ?? 'NONE';
    const statusOption = READING_STATUS_OPTIONS.find(
      option => option.value === currentStatus
    );
    return statusOption?.color ?? utils.textQuaternary;
  };

  return {
    libraryIconName,
    queueIconName,
    listIconName,
    readingStatusIconName,
    readingStatusIconColor
  };
}

export function ContentActionButtons(props: ContentActionButtonsProps): JSX.Element {
  // Shared action button styling using design system
  const actionButtonClass = buttons.contentActions.base;

  // Get icon names - wrapped in createMemo to ensure reactivity
  const iconNames = createMemo(() => getIconNames(props.state));

  // Check if content is a book
  const isBook = () => {
    const type = props.item.type.toLowerCase();
    return type === 'book';
  };

  // Check if we should show action buttons
  const showActionButtons = () => {
    return !props.readOnly;
  };

  // Create dropdown handlers - wrapped in createMemo to ensure reactivity
  const dropdownHandlers = createMemo(() => createDropdownHandlers(props.state));

  return (
    <Show when={showActionButtons()}>
      <div class={buttons.contentActions.container}>
        {/* Library Button - only for books */}
        <Show when={isBook()}>
          <button
            onClick={() => { props.actions.handleLibraryToggle().catch(() => {}); }}
            disabled={props.state.isLoadingLibrary()}
            class={`${actionButtonClass} ${
              props.state.isLoadingLibrary() ? buttons.contentActions.loading : ''
            }`}
            title={(props.state.inLibrary() ?? false) === true ? 'Remove from library' : 'Add to library'}
          >
            <Show when={!props.state.isLoadingLibrary()} fallback={
              <div class={status.loading.spinnerSmall} />
            } >
              <Icon name={iconNames().libraryIconName()} />
            </Show>
          </button>
        </Show>

        {/* Queue Button - Direct toggle (single queue per user) */}
        <button
          onClick={() => { props.actions.handleQueueToggle().catch(() => {}); }}
          disabled={props.state.isLoadingQueue()}
          class={`${actionButtonClass} ${
            props.state.isLoadingQueue() ? buttons.contentActions.loading : ''
          }`}
          title={(props.state.wantToRead() ?? false) ? 'Remove from queue' : 'Add to queue'}
        >
          <Show when={!props.state.isLoadingQueue()} fallback={
            <div class={status.loading.spinnerSmall} />
          }>
            <Icon name={iconNames().queueIconName()} />
          </Show>
        </button>

        {/* List Button */}
        <button
          onClick={() => {
            dropdownHandlers().handleListDropdownOpen().catch(() => {});
          }}
          disabled={props.state.isLoadingList()}
          class={`${actionButtonClass} ${
            props.state.isLoadingList() ? buttons.contentActions.loading : ''
          }`}
          title="Add to list"
        >
          <Show when={!props.state.isLoadingList()} fallback={
            <div class={status.loading.spinnerSmall} />
          }>
            <Icon name={iconNames().listIconName()} />
          </Show>
        </button>

        {/* Reading Status Button */}
        <button
          onClick={() => { dropdownHandlers().handleReadingStatusDropdownToggle(); }}
          disabled={props.state.isLoadingReadingStatus()}
          class={`${actionButtonClass} ${
            props.state.isLoadingReadingStatus() ?
              buttons.contentActions.loading :
              ''
          }`}
          title="Update reading status"
        >
          <Show when={!props.state.isLoadingReadingStatus()} fallback={
            <div class={status.loading.spinnerSmall} />
          }>
            <Icon name={iconNames().readingStatusIconName()} class={iconNames().readingStatusIconColor()} />
          </Show>
        </button>
      </div>
    </Show>
  );
}
