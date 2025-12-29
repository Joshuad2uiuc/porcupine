// External libraries
import { createSignal, createEffect, onMount, onCleanup, Show, untrack } from 'solid-js';
import type { JSX } from 'solid-js';

// Internal modules
import { Toast } from '../../shared/components';
import { Z_INDEX_DROPDOWN } from '../../shared/constants/ui';
import { useIsMobileLayout } from '../../shared/stores';
import { cards, animations, shadows, spacing } from '../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../shared/types/content';

// Component imports
import { ContentActionButtons } from './components/ContentActionButtons';
import { ContentDesktopLayout } from './components/ContentDesktopLayout';
import { ContentDropdowns } from './components/ContentDropdowns';
import { ContentMobileLayout } from './components/ContentMobileLayout';
// Hook imports
import { useContentActions } from './hooks/useContentActions';
import { useContentStateForItem } from './hooks/useContentStateRegistry';
import { useImageHandling } from './hooks/useImageHandling';

interface ContentProps {
  item: ContentData;
  onRead?: (itemId: string) => void;
  className?: string;
  inPost?: boolean;
  onLibraryRefresh?: () => void; // For triggering parent page refresh
  onQueueRefresh?: () => void; // For triggering parent page refresh
  onListRefresh?: () => void; // For triggering parent page refresh
  onReadingStatusRefresh?: () => void; // For triggering parent page refresh
  viewContext?: 'owner' | 'viewer'; // Controls which actions are available
  readOnly?: boolean; // If true, hides all action buttons
}

// Helper function to reset content state
function resetContentState(state: ReturnType<typeof useContentStateForItem>) {
  // eslint-disable-next-line no-undefined
  state.setInLibrary(undefined);
  // eslint-disable-next-line no-undefined
  state.setWantToRead(undefined);
  // eslint-disable-next-line no-undefined
  state.setInList(undefined);
  // eslint-disable-next-line no-undefined
  state.setReadingStatus(undefined);
  state.setListMemberships(new Set());
  state.setIsLoadingLibrary(false);
  state.setIsLoadingQueue(false);
  state.setIsLoadingList(false);
  state.setIsLoadingStatus(false);
  state.setIsLoadingReadingStatus(false);
  state.setShowListDropdown(false);
  state.setShowReadingStatusDropdown(false);
}

// Helper function to setup click outside handler
function setupClickOutsideHandler(
  state: ReturnType<typeof useContentStateForItem>
) {
  const handleClickOutside = (e: Event) => {
    const target = e.target as HTMLElement;
    const isDropdownContainer = target.closest('.dropdown-container');
    const isActionButton = target.closest(
      'button[title*="Add to"], button[title*="Update reading"], ' +
      'button[title*="Remove from"], button[title*="library"]'
    );

    if (!isDropdownContainer && !isActionButton) {
      state.setShowListDropdown(false);
      state.setShowReadingStatusDropdown(false);
    }
  };

  document.addEventListener('click', handleClickOutside);
  return () => document.removeEventListener('click', handleClickOutside);
}

export function Content(props: ContentProps): JSX.Element {
  // Use global mobile layout state
  const isMobileLayout = useIsMobileLayout();

  // Use hooks for state management with item-specific state
  // We use untrack here because the hook expects a static ID at initialization
  // and reactivity is handled by the createEffect below that resets state when item changes
  const state = useContentStateForItem(untrack(() => props.item.id));
  const actions = useContentActions(
    () => props.item, // Pass as reactive function
    state,
    () => props.onLibraryRefresh?.(),
    () => props.onQueueRefresh?.(),
    () => props.onListRefresh?.(),
    () => props.onReadingStatusRefresh?.()
  );

  // Image handling hook
  const imageHandling = useImageHandling(
    () => props.item.coverImage,
    () => props.item.id
  );

  // Track the current item ID to detect changes and prevent unnecessary resets
  const [currentItemId, setCurrentItemId] = createSignal<string | null>(null);
  const [hasInitialLoad, setHasInitialLoad] = createSignal(false);

  // Cleanup state when component unmounts
  onCleanup(() => {
    state.cleanup();
  });

  // Reset state when item changes
  createEffect(() => {
    const newItemId = props.item.id;
    const prevItemId = currentItemId();

    if (newItemId) {
      // If this is the first load or a different item
      if (!hasInitialLoad() || newItemId !== prevItemId) {
        setCurrentItemId(newItemId);
        if (!hasInitialLoad()) {
          setHasInitialLoad(true);
        }

        resetContentState(state);

        // Force a complete re-fetch immediately when a new item is selected
        actions.fetchContentStatus().catch(() => {
          // Error handled by component state
        });
      }
    }
  });

  // Setup component lifecycle
  onMount(() => {
    return setupClickOutsideHandler(state);
  });

  // Check if we should show action buttons
  const showActionButtons = () => {
    // If explicitly read-only, don't show action buttons
    return !props.readOnly;
  };


  return (
    <div class="relative">
      {/* Toast Notification */}
      <Show when={actions.showToast()}>
        <Toast message={actions.toastMessage()} position="top-right" />
      </Show>

      <div
        class={`${
          !props.inPost ? `${cards.base} border` : ''
        } rounded-lg ${!props.inPost ? `${shadows.sm} hover:${shadows.md}` : ''} ${animations.allTransition} ${
          props.className ?? ''
        } flex flex-col w-full relative overflow-visible`}
      >
        {/* Layout Mode Switch */}
        <Show when={isMobileLayout()} fallback={
          <ContentDesktopLayout
            item={props.item}
            state={state}
            actions={actions}
            imageHandling={imageHandling}
            readOnly={props.readOnly}
          />
        }>
          <ContentMobileLayout
            item={props.item}
            state={state}
            actions={actions}
            imageHandling={imageHandling}
            readOnly={props.readOnly}
          />
        </Show>

        {/* Action Buttons - Positioned for non-compact desktop mode */}
        <Show when={!isMobileLayout() && !imageHandling.isCompact() && showActionButtons()}>
          <div class={`absolute bottom-0 right-4 ${spacing.paddingSm}`}>
            <ContentActionButtons
              item={props.item}
              state={state}
              actions={actions}
              readOnly={props.readOnly}
            />
            </div>
          </Show>

        {/* Dropdowns positioned inside card container but with high z-index */}
        <Show when={showActionButtons()}>
          <div
            class={`${isMobileLayout() || imageHandling.isCompact() ? `relative mt-2 ${spacing.cardContent}` : `absolute bottom-0 right-4 ${spacing.paddingSm}`} pointer-events-none`}
            style={{ 'z-index': `${Z_INDEX_DROPDOWN} !important` }}
          >
            <div class={`${isMobileLayout() || imageHandling.isCompact() ? 'flex justify-end' : 'relative'} pointer-events-auto`}>
              <ContentDropdowns state={state} actions={actions} />
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}
