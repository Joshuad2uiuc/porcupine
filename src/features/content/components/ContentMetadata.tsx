import { A } from '@solidjs/router';
import { Show, createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

import { utils, animations, textTruncation, typography, spacing } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import { formatDateLocal } from '../../../shared/utils/dateUtils';
import { normalizeDomain } from '../../../shared/utils/toContentData';

interface ContentMetadataProps {
  item: ContentData;
  isCompact?: boolean;
  className?: string;
}

// Helper function to get domain name
// Handles both string domains and object domains ({ name: string }) from API
function getDomainName(item: ContentData): string {
  const type = item.type;
  const isBook = type === 'book';

  // Normalize domain - handles both string and { name: string } formats
  const domainName = normalizeDomain(item.domain as string | { name: string } | null | undefined);

  if (isBook) {
    if (domainName && domainName !== 'Unknown Source') {
      return domainName;
    }
    return 'Unknown Publisher';
  } else {
    if (domainName) {
      return domainName;
    }
    if (item.url) {
      return new URL(item.url).hostname;
    }
    return 'Unknown Source';
  }
}

// Helper component for title section
function TitleSection(props: {
  item: ContentData;
  isBook: boolean;
  isCompact?: boolean;
}) {
  return (
    <Show when={props.item.id && props.item.title}>
      <h3 class={`${typography.weights.semibold} mb-2 leading-tight ${
        props.isCompact ? typography.sizes.base : typography.sizes.lg
      }`}>
        <Show when={props.isBook}>
          <A
            href={`/content/${props.item.id}`}
            class={`${utils.textPrimary} hover:text-primary-600 ` +
              `dark:hover:text-primary-400 ${animations.colorTransition} cursor-pointer`}
          >
            {props.item.title}
          </A>
        </Show>
        <Show when={!props.isBook && props.item.url}>
          <a
            href={props.item.url}
            target="_blank"
            rel="noopener noreferrer"
            class={`${utils.textPrimary} hover:text-primary-600 ` +
              `dark:hover:text-primary-400 ${animations.colorTransition} cursor-pointer`}
          >
            {props.item.title}
          </a>
        </Show>
        <Show when={!props.isBook && !props.item.url}>
          <span class={`${utils.textPrimary} cursor-default`}>
            {props.item.title}
          </span>
        </Show>
      </h3>
    </Show>
  );
}

// Helper component for metadata row
function MetadataRow(props: {
  publisher: string;
  publishedDate?: string;
  pages?: number;
  readingTime?: number;
}) {
  return (
    <div class={`flex items-center justify-between ${typography.sizes.xs} mb-2`}>
      {/* Left: Publisher/Domain */}
      <div class="flex items-center">
        <Show when={props.publisher}>
          <span class={`font-medium ${utils.textSecondary}`}>
            {props.publisher}
          </span>
        </Show>
      </div>

      {/* Right: Published Date + Pages/Reading Time */}
      <div class={`flex items-center ${spacing.gapSm}`}>
        <Show when={props.publishedDate}>
          <span class={utils.textTertiary}>
            {formatDateLocal((() => {
              const date = props.publishedDate;
              if (!date) {return '';}
              if (typeof date === 'string') {return date;}
              if (typeof date === 'object' && 'toISOString' in date) {
                return (date as Date).toISOString();
              }
              return '';
            })())}
          </span>
        </Show>
        <Show when={props.publishedDate && (props.pages ?? props.readingTime)}>
          <span class={utils.textQuaternary}>•</span>
        </Show>
        <Show when={props.pages}>
          <span class={utils.textTertiary}>
            {props.pages} pages
          </span>
        </Show>
        <Show when={!props.pages && props.readingTime}>
          <span class={utils.textTertiary}>
            {props.readingTime} min read
          </span>
        </Show>
      </div>
    </div>
  );
}

export function ContentMetadata(props: ContentMetadataProps): JSX.Element {
  // Process author list
  const authorList = createMemo(() => {
    // Handle the authors array
    if (props.item.authors && Array.isArray(props.item.authors) && props.item.authors.length > 0) {
      return props.item.authors.filter(author => author && typeof author === 'string');
    }

    // Handle the single author object
    if (props.item.author) {
      if (typeof props.item.author === 'string') {
        return [props.item.author];
      }
      if (typeof props.item.author === 'object' && props.item.author.name) {
        return [props.item.author.name];
      }
    }

    return [];
  });

  // Display values computation
  const displayValues = createMemo(() => {
    return {
      publisher: getDomainName(props.item),
      hasDescription: !!props.item.description
    };
  });

  // Check if content is a book
  const isBook = createMemo(() => {
    const type = props.item.type.toLowerCase();
    return type === 'book';
  });

  return (
    <div class={props.className ?? ''}>
      <MetadataRow
        publisher={displayValues().publisher}
        publishedDate={(() => {
          const date = props.item.publishedDate;
          if (!date) {
            // eslint-disable-next-line no-undefined
            return undefined;
          }
          if (typeof date === 'string') {
            return date;
          }
          if (date instanceof Date) {
            return date.toISOString();
          }
          // eslint-disable-next-line no-undefined
          return undefined;
        })()}
        pages={props.item.pages}
        readingTime={props.item.readingTime}
      />

      <TitleSection
        item={props.item}
        isBook={isBook()}
        isCompact={props.isCompact}
      />

      {/* Authors */}
      <Show when={authorList().length > 0}>
        <p class={`${typography.sizes.sm} mb-3 ${utils.textSecondary}`}>
          {authorList().join(', ')}
        </p>
      </Show>

      {/* Description */}
      <Show when={displayValues().hasDescription}>
        <p class={`${textTruncation.description} ${props.isCompact ? 'mb-4' : 'mb-3'}`}>
          {props.item.description}
        </p>
      </Show>
    </div>
  );
}
