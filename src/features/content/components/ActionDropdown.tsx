import type { JSX } from 'solid-js';
import { Show, For } from 'solid-js';

import { Icon } from '../../../shared/components';
import { Z_INDEX_DROPDOWN_MAX } from '../../../shared/constants/ui';
import { utils, cards, shadows, animations } from '../../../shared/styles/tailwind-patterns';
import { ErrorLogger } from '../../../shared/utils/errorHandling';

export interface DropdownOption {
  id: string;
  label: string;
  icon?: string;
  iconColor?: string;
  onClick: () => void;
  isSelected?: boolean;
  isDisabled?: boolean;
  loadingText?: string;
}

interface ActionDropdownProps {
  isOpen: boolean;
  title: string;
  options: DropdownOption[];
  width?: string;
  emptyState?: {
    text: string;
    action?: {
      label: string;
      onClick: () => void;
      isLoading?: boolean;
      loadingText?: string;
    };
  };
}

export function ActionDropdown(props: ActionDropdownProps): JSX.Element {
  const getWidth = () => props.width ?? 'w-36';

  return (
    <Show when={props.isOpen}>
      <div
        role="menu"
        tabIndex={0}
        aria-label={props.title}
        class={`dropdown-container absolute right-0 bottom-full mb-2 ${getWidth()} rounded-md ${shadows.lg} ${cards.background} ${cards.border} border pointer-events-auto`}
        style={{ 'z-index': `${Z_INDEX_DROPDOWN_MAX} !important` }}
        onMouseEnter={() => ErrorLogger.info('ActionDropdown container entered', 'ACTION_DROPDOWN')}
        onMouseLeave={() => ErrorLogger.info('ActionDropdown container left', 'ACTION_DROPDOWN')}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.currentTarget.blur();
          }
        }}
      >
        <div class="py-1">

          <Show when={props.options.length > 0} fallback={
            <Show when={props.emptyState}>
              {(state) => (
                <Show when={state().action} fallback={
                  <div class={`px-4 py-2 text-sm ${utils.textTertiary}`}>
                    {state().text}
                  </div>
                }>
                  {(action) => (
                    <button
                      onClick={action().onClick}
                      disabled={action().isLoading}
                      aria-label={action().label}
                      class={`w-full text-left px-4 py-2 text-sm ${animations.colorTransition} ${
                        action().isLoading ?
                          `${utils.textTertiary} cursor-not-allowed` :
                          `text-primary-500 ${utils.hoverBackground} hover:text-primary-400`
                      }`}
                    >
                      <div class="flex items-center gap-2">
                        <Show when={!action().isLoading} fallback={
                          <div class="animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full" />
                        }>
                          <Icon name="plus" size={14} />
                        </Show>
                        <span>
                          {action().isLoading ?
                            action().loadingText ?? 'Loading...' :
                            action().label
                          }
                        </span>
                      </div>
                    </button>
                  )}
                </Show>
              )}
            </Show>
          }>
            <For each={props.options}>
              {(option) => (
                <button
                  onClick={option.onClick}
                  disabled={option.isDisabled}
                  aria-label={option.label}
                  onMouseEnter={() => {
                    ErrorLogger.info(`ActionDropdown hover: ${option.label}`, 'ACTION_DROPDOWN');
                  }}
                  class={`w-full text-left px-3 py-2 text-sm ${animations.colorTransition} ${
                    option.isDisabled ?
                      `${utils.textTertiary} cursor-not-allowed` :
                      `${utils.textSecondary} ${utils.hoverBackground}`
                  } ${option.isSelected ? utils.accentBackground : ''}`}
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2.5">
                      <Show when={option.icon}>
                        {(iconName) => (
                          <Icon
                            name={iconName()}
                            size={16}
                            class={option.iconColor ?? 'text-current'}
                          />
                        )}
                      </Show>
                      <span>{option.label}</span>
                    </div>
                    <Show when={option.isSelected}>
                      <Icon name="check-circle" size={14} class="text-semantic-success-500" />
                    </Show>
                  </div>
                </button>
              )}
            </For>
          </Show>
        </div>
      </div>
    </Show>
  );
}

export default ActionDropdown;
