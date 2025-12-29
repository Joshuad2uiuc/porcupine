import { A } from '@solidjs/router';
import type { Component } from 'solid-js';
import { Show } from 'solid-js';

import { utils, cards, shadows, animations, reading, typography } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import { formatDateLocal } from '../../../shared/utils/dateUtils';

interface ContentViewModeProps {
  content: ContentData;
}

export const ContentViewMode: Component<ContentViewModeProps> = (props) => {
  return (
    <div class="space-y-6">
      <div class="flex flex-col lg:flex-row gap-8">
        <Show when={props.content.coverImage}>
          <div class="lg:w-48 flex-shrink-0">
            <div class={`w-full h-64 overflow-hidden rounded-lg ${shadows.md} ${cards.background}`}>
              <img
                src={props.content.coverImage}
                alt={props.content.title}
                class="w-full h-full object-cover"
              />
            </div>
          </div>
        </Show>

        <div class={`flex-1 ${props.content.coverImage ? '' : 'w-full'}`}>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 class={`${typography.smallText} font-medium mb-1`}>Title</h3>
              <p class={`${utils.textPrimary} font-semibold`}>
                {props.content.title || 'No title'}
              </p>
            </div>

            <div>
              <h3 class={`${typography.smallText} font-medium mb-1`}>Author</h3>
              <p class={utils.textPrimary}>
                {props.content.author?.name ?? 'Not set'}
              </p>
            </div>

            <div>
              <h3 class={`${typography.smallText} font-medium mb-1`}>Published</h3>
              <p class={utils.textPrimary}>
                {props.content.publishedDate ? formatDateLocal(props.content.publishedDate) : 'Not set'}
              </p>
            </div>

            <div>
              <h3 class={`${typography.smallText} font-medium mb-1`}>Reading Time</h3>
              <p class={utils.textPrimary}>
                {props.content.readingTime ? `${props.content.readingTime} minutes` : 'Not set'}
              </p>
            </div>

            <div>
              <h3 class={`${typography.smallText} font-medium mb-1`}>Pages</h3>
              <p class={utils.textPrimary}>
                {props.content.pages ?? 'Not set'}
              </p>
            </div>

            <Show when={props.content.domain}>
              <div>
                <h3 class={`${typography.smallText} font-medium mb-1`}>Source</h3>
                <p class={utils.textPrimary}>
                  {props.content.domain ?? 'Not set'}
                </p>
              </div>
            </Show>

            <Show when={props.content.firstCatalogedBy}>
              <div>
                <h3 class={`${typography.smallText} font-medium mb-1`}>First Cataloged By</h3>
                <p class={utils.textPrimary}>
                  {props.content.firstCatalogedBy ?? 'Not set'}
                </p>
              </div>
            </Show>
          </div>
        </div>
      </div>

      <Show when={props.content.description}>
        <div class={`mt-8 p-4 rounded-lg ${cards.background} ${cards.border} border`}>
          <h3 class={`${typography.smallText} font-medium mb-2`}>Description</h3>
          <div class={reading.description}>
            {props.content.description}
          </div>
        </div>
      </Show>
    </div>
  );
};

export const ContentTitle: Component<ContentViewModeProps> = (props) => {
  return (
    <>
      <Show when={props.content.type.toLowerCase() === 'book'}>
        <h1 class={typography.pageTitle}>
          <A
            href={`/content/${props.content.id}`}
            class={`${utils.textPrimary} hover:text-primary-600 dark:hover:text-primary-400 ${animations.colorTransition} cursor-pointer underline decoration-1 underline-offset-2 hover:decoration-2`}
          >
            {props.content.title}
          </A>
        </h1>
      </Show>
      <Show when={props.content.type.toLowerCase() !== 'book' && props.content.url}>
        <h1 class={typography.pageTitle}>
          <a
            href={props.content.url}
            target="_blank"
            rel="noopener noreferrer"
            class={`${utils.textPrimary} hover:text-primary-600 dark:hover:text-primary-400 ${animations.colorTransition} cursor-pointer underline decoration-1 underline-offset-2 hover:decoration-2`}
          >
            {props.content.title}
          </a>
        </h1>
      </Show>
      <Show when={props.content.type.toLowerCase() !== 'book' && !props.content.url}>
        <h1 class={typography.pageTitle}>
          {props.content.title}
        </h1>
      </Show>
    </>
  );
};
