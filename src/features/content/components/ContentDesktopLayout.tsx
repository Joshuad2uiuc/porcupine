import { Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { spacing } from '../../../shared/styles/tailwind-patterns';
import type { ContentData } from '../../../shared/types/content';
import type { ContentActionsHook } from '../hooks/useContentActions';
import type { ContentStateHook } from '../hooks/useContentStateRegistry';
import type { ImageHandlingHook } from '../hooks/useImageHandling';

import { ContentActionButtons } from './ContentActionButtons';
import { ContentMetadata } from './ContentMetadata';

interface ContentDesktopLayoutProps {
  item: ContentData;
  state: ContentStateHook;
  actions: ContentActionsHook;
  imageHandling: ImageHandlingHook;
  readOnly?: boolean;
}

export function ContentDesktopLayout(props: ContentDesktopLayoutProps): JSX.Element {
  // Helper function to compute min-height based on image size
  const getMinHeight = () => {
    if (props.imageHandling.isCompact()) {
      return 'min-h-[120px]';
    }
    const size = props.imageHandling.getImageSize();
    if (size === 'tall') {return 'min-h-[171px]';}
    if (size === 'medium') {return 'min-h-[200px]';}
    if (size === 'wide') {return 'min-h-[126px]';}
    return 'min-h-[160px]';
  };

  return (
    <div class={`flex ${props.imageHandling.isCompact() ? 'flex-col' : 'flex-row'} relative`}>
      {/* Cover Image */}
      <Show when={!props.imageHandling.isCompact() && props.item.coverImage}>
        <div class={`flex-shrink-0 ${props.imageHandling.imageClasses()} relative overflow-hidden rounded-md`}>
          <img
            src={props.item.coverImage}
            alt={`Cover for ${props.item.title || 'Content'}`}
            class="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      </Show>

      {/* Content */}
      <div class={`flex-1 ${spacing.cardContent} ${getMinHeight()}`}>
        <ContentMetadata
          item={props.item}
          isCompact={props.imageHandling.isCompact()}
        />

        {/* Action Buttons for Compact Mode - Below content */}
        <Show when={props.imageHandling.isCompact()}>
          <div class="mt-2">
            <ContentActionButtons
              item={props.item}
              state={props.state}
              actions={props.actions}
              readOnly={props.readOnly}
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
