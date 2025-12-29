/**
 * ContentFeedLoading Component
 *
 * Unified loading spinner component for content feeds.
 * Displays a centered loading indicator with consistent styling.
 */

import type { Component } from 'solid-js';

import { layouts, utils, status } from '../../styles/tailwind-patterns';

import type { ContentFeedLoadingProps } from './types';

/**
 * Loading state component for content feeds.
 *
 * @example
 * ```tsx
 * <ContentFeedLoading />
 * ```
 */
const ContentFeedLoading: Component<ContentFeedLoadingProps> = (props) => {
  return (
    <div
      class={`${layouts.pageContainer} flex items-center justify-center py-12 ${props.class ?? ''}`}
    >
      <div class={`text-center ${utils.textSecondary}`}>
        <div
          class={`${status.loading.spinnerSmall} border-current border-t-transparent mx-auto mb-4 h-8 w-8 border-2 rounded-full`}
        />
        <span>Loading...</span>
      </div>
    </div>
  );
};

export default ContentFeedLoading;
