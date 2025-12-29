import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { spacing } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import type { ContentActionsHook } from '../hooks/useContentActions';
import type { ContentStateHook } from '../hooks/useContentStateRegistry';
import type { ImageHandlingHook } from '../hooks/useImageHandling';

import { ContentActionButtons } from './ContentActionButtons';
import { ContentMetadata } from './ContentMetadata';

interface ContentMobileLayoutProps {
  item: ContentData;
  state: ContentStateHook;
  actions: ContentActionsHook;
  imageHandling: ImageHandlingHook;
  readOnly?: boolean;
}

export function ContentMobileLayout(props: ContentMobileLayoutProps): JSX.Element {
  return (
    <div class="flex flex-col w-full">
      {/* High-res image only on mobile */}
      <Show when={props.imageHandling.isHighResForMobile()}>
        <div class={`w-full mb-4 ${spacing.cardContent} pt-4`}>
          <img
            src={props.item.coverImage}
            alt={`Cover for ${props.item.title || 'Content'}`}
            class="w-full h-auto object-cover rounded-md"
            loading="lazy"
          />
        </div>
      </Show>

      {/* Content */}
      <div class={`${spacing.cardContent} py-2`}>
        <ContentMetadata
          item={props.item}
          isCompact={true}
        />

        {/* Action buttons for mobile */}
        <div class="mt-2">
          <ContentActionButtons
            item={props.item}
            state={props.state}
            actions={props.actions}
            readOnly={props.readOnly}
          />
        </div>
      </div>
    </div>
  );
}
