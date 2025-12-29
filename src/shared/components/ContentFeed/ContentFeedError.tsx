/**
 * ContentFeedError Component
 *
 * Unified error state component for content feeds.
 * Displays an error message with optional retry button.
 */

import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { layouts, utils, cards, typography, buttons, status, forms } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

import type { ContentFeedErrorProps } from './types';

/**
 * Error state component for content feeds.
 *
 * @example
 * ```tsx
 * <ContentFeedError
 *   message="Failed to load content"
 *   onRetry={() => refetch()}
 * />
 * ```
 */
const ContentFeedError: Component<ContentFeedErrorProps> = (props) => {
  const handleRetry = () => {
    if (props.onRetry) {
      props.onRetry();
    }
  };

  return (
    <div
      class={`${layouts.pageContainer} flex items-center justify-center py-12 ${props.class ?? ''}`}
    >
      <div class={`text-center max-w-md ${cards.content} p-6`}>
        <div
          class={`rounded-full h-12 w-12 mx-auto flex items-center justify-center mb-4 ${forms.errorBg}`}
        >
          <Icon name="alert-circle" size={24} class={status.errorText} />
        </div>
        <h3 class={`${typography.subsectionTitle} mb-2 ${utils.textPrimary}`}>
          Something went wrong
        </h3>
        <p class={`${typography.smallText} ${utils.textSecondary} mb-4`}>
          {props.message}
        </p>
        <Show when={props.onRetry}>
          <button
            onClick={handleRetry}
            class={`${buttons.base} ${buttons.primary} ${buttons.md}`}
          >
            <Icon name="refresh-cw" size={16} class="mr-2" />
            Try again
          </button>
        </Show>
      </div>
    </div>
  );
};

export default ContentFeedError;
