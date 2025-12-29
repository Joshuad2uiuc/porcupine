import { utils } from '../../../shared/styles/tailwind-patterns';

interface CurrentlyReadingHeaderProps {
  itemCount: number;
}

export function CurrentlyReadingHeader(props: CurrentlyReadingHeaderProps) {
  return (
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div>
          <h1 class={`text-2xl font-bold ${utils.textPrimary}`}>
            Currently Reading
          </h1>
          <p class={`text-sm ${utils.textSecondary} mt-1`}>
            Content you are currently reading or have paused
          </p>
          <div class="flex items-center gap-2 mt-2">
            <span class={`text-sm ${utils.textSecondary}`}>
              {props.itemCount} {props.itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
