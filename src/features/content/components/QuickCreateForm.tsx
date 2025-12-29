/**
 * Form rendering component for QuickCreatePost
 */

import type { JSX } from 'solid-js';
import { Show, For } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, cards, shadows, buttons, forms, typography, textTruncation } from '../../../shared/styles/tailwind-patterns';

interface InteractionType {
  id: string;
  label: string;
  icon: string;
}

interface QuickCreateFormProps {
  isExpanded: boolean;
  url: string;
  selectedActionType: string;
  showDropdown: boolean;
  isSubmitting: boolean;
  interactionTypes: InteractionType[];
  selectedAction: InteractionType;
  onExpand: () => void;
  onUrlChange: (value: string) => void;
  onKeyPress: (e: KeyboardEvent) => void;
  onSubmit: () => void;
  onReset: () => void;
  onToggleDropdown: () => void;
  onSelectActionType: (typeId: string) => void;
  onCloseDropdown: () => void;
}

interface ActionTypeDropdownProps {
  selectedAction: InteractionType;
  showDropdown: boolean;
  selectedActionType: string;
  interactionTypes: InteractionType[];
  onToggle: () => void;
  onSelect: (typeId: string) => void;
  onClose: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
}

function ActionTypeDropdown(props: ActionTypeDropdownProps): JSX.Element {
  const handleToggle = () => props.onToggle();
  const handleKeyDown = (e: KeyboardEvent) => props.onKeyDown(e);

  return (
    <div class="relative w-[15%] min-w-[80px]">
      <button
        onClick={handleToggle}
        class={`flex items-center justify-between w-full px-2 py-2 rounded-md border ${cards.border} ${utils.textPrimary} ${utils.hoverBackground} transition-colors`}
      >
        <div class="flex items-center gap-1">
          <Icon name={props.selectedAction.icon} size={14} />
          <span class={`text-xs font-medium ${textTruncation.single}`}>
            {props.selectedAction.label}
          </span>
        </div>
        <Icon name="caret-down" size={10} />
      </button>

      <Show when={props.showDropdown}>
        <div
          role="menu"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          class={`absolute top-full left-0 mt-1 w-40 rounded-md ${shadows.lg} border z-50 ${cards.background} ${cards.border} pointer-events-auto`}
        >
          <For each={props.interactionTypes}>{type => (
            <button
              onClick={() => {
                props.onSelect(type.id);
                props.onClose();
              }}
              class={`w-full flex items-center gap-2 px-3 py-2 text-left ${utils.textPrimary} ${utils.hoverBackground} first:rounded-t-md last:rounded-b-md transition-colors ${
                props.selectedActionType === type.id ? utils.accentBackground : ''
              }`}
            >
              <Icon name={type.icon} size={16} />
              <span class={typography.smallText}>{type.label}</span>
            </button>
          )}</For>
        </div>
      </Show>
    </div>
  );
}

export function QuickCreateForm(props: QuickCreateFormProps): JSX.Element {
  // Wrap handlers for proper reactivity
  const handleExpand = () => props.onExpand();
  const handleToggleDropdown = () => props.onToggleDropdown();
  const handleKeyPress = (e: KeyboardEvent) => props.onKeyPress(e);
  const handleSubmit = () => props.onSubmit();
  const handleReset = () => props.onReset();
  const handleCloseDropdown = () => props.onCloseDropdown();

  const handleDropdownKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleCloseDropdown();
    }
  };

  const handleOverlayKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Enter') {
      handleCloseDropdown();
    }
  };

  return (
    <div class={`w-full ${cards.background} rounded-lg ${shadows.sm} border ${cards.border}`}>
      <div class="p-4">
        <Show when={!props.isExpanded}>
          <button
            onClick={handleExpand}
            class={`w-full text-left py-3 px-4 rounded-md border ${cards.border} ${utils.textTertiary} ${utils.hoverBackground} transition-colors`}
          >
            Create New Post...
          </button>
        </Show>

        <Show when={props.isExpanded}>
          <div class="flex gap-2 items-center">
            <ActionTypeDropdown
              selectedAction={props.selectedAction}
              showDropdown={props.showDropdown}
              selectedActionType={props.selectedActionType}
              interactionTypes={props.interactionTypes}
              onToggle={handleToggleDropdown}
              onSelect={props.onSelectActionType}
              onClose={handleCloseDropdown}
              onKeyDown={handleDropdownKeyDown}
            />

            <input
              type="url"
              value={props.url}
              onInput={(e) => props.onUrlChange(e.currentTarget.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter URL or ISBN..."
              aria-label="Enter URL or ISBN"
              disabled={props.isSubmitting}
              class={`flex-1 ${forms.inputBase} ${forms.inputFocus} transition-colors`}
            />

            <button
              onClick={handleSubmit}
              disabled={!props.url.trim() || props.isSubmitting}
              class={`${buttons.primary} px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Show when={props.isSubmitting}>
                <div class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
              </Show>
              <Show when={!props.isSubmitting}>Submit</Show>
            </button>

            <button onClick={handleReset} class={`${buttons.ghost} px-3 py-2`}>
              <Icon name="x" size={16} />
            </button>
          </div>
        </Show>
      </div>

      <Show when={props.showDropdown}>
        <div
          role="button"
          tabIndex={0}
          aria-label="Close dropdown"
          class="fixed inset-0 z-10"
          onClick={handleCloseDropdown}
          onKeyDown={handleOverlayKeyDown}
        />
      </Show>
    </div>
  );
}
