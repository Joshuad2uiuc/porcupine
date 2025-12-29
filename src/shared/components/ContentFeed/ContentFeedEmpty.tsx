/**
 * ContentFeedEmpty Component
 *
 * Configurable empty state component for content feeds.
 * Displays an icon, title, optional description, and optional action button.
 */

import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { cards, typography, utils, buttons } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

import type { ContentFeedEmptyProps } from './types';

/**
 * Empty state component for content feeds.
 *
 * @example
 * ```tsx
 * <ContentFeedEmpty
 *   config={{
 *     icon: 'bookmark',
 *     title: 'Your queue is empty',
 *     description: 'Add content to your reading queue to see it here',
 *     action: {
 *       label: 'Browse content',
 *       onClick: () => navigate('/explore'),
 *     },
 *   }}
 * />
 * ```
 */
const ContentFeedEmpty: Component<ContentFeedEmptyProps> = (props) => {
  // Extract action handlers to avoid reactivity issues
  const handleActionClick = () => {
    const action = props.config.action;
    if (action) {
      action.onClick();
    }
  };

  return (
    <div class={`text-center py-16 ${props.class ?? ''}`}>
      <Show when={props.config.icon}>
        {(icon) => (
          <div
            class={`rounded-full h-16 w-16 mx-auto flex items-center justify-center mb-4 ${cards.background}`}
          >
            <Icon name={icon()} size={24} class={utils.textTertiary} />
          </div>
        )}
      </Show>

      <h3 class={`${typography.headingLg} mb-2 ${utils.textPrimary}`}>
        {props.config.title}
      </h3>

      <Show when={props.config.description}>
        <p class={`${typography.smallText} ${utils.textSecondary} mb-4`}>
          {props.config.description}
        </p>
      </Show>

      <Show when={props.config.action}>
        {(action) => (
          <button
            onClick={handleActionClick}
            class={`${buttons.base} ${buttons.primary} ${buttons.md} mt-4`}
          >
            {action().label}
          </button>
        )}
      </Show>
    </div>
  );
};

export default ContentFeedEmpty;
