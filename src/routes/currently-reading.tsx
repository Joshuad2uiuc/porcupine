import { Suspense, Show } from 'solid-js';

import { useCurrentlyReading } from '../shared/hooks/useCurrentlyReading';

import { CurrentlyReadingEmptyState } from './currently-reading/components/CurrentlyReadingEmptyState';
import { CurrentlyReadingErrorState } from './currently-reading/components/CurrentlyReadingErrorState';
import { CurrentlyReadingHeader } from './currently-reading/components/CurrentlyReadingHeader';
import { CurrentlyReadingList } from './currently-reading/components/CurrentlyReadingList';
import { CurrentlyReadingLoadingState } from './currently-reading/components/CurrentlyReadingLoadingState';

function CurrentlyReadingPageContent() {
  // Use the shared hook for fetching currently reading content
  const { items, loading, error, refetch } = useCurrentlyReading({ limit: 100 });

  // Wrapper for refresh that returns void (for event handlers)
  const handleRefresh = () => {
    refetch().catch(() => {
      // Error handled by hook
    });
  };

  return (
    <div class="space-y-6">
      <CurrentlyReadingHeader itemCount={items().length} />

      {/* Loading State */}
      <Show when={loading()}>
        <CurrentlyReadingLoadingState />
      </Show>

      {/* Error State */}
      <Show when={error()}>
        <CurrentlyReadingErrorState error={error()} onRetry={handleRefresh} />
      </Show>

      {/* Content */}
      <Show when={!loading() && !error()}>
        <Show
          when={items().length > 0}
          fallback={<CurrentlyReadingEmptyState />}
        >
          <CurrentlyReadingList items={items()} onRefresh={handleRefresh} />
        </Show>
      </Show>
    </div>
  );
}

export default function CurrentlyReadingPage() {
  return (
    <Suspense fallback={<CurrentlyReadingLoadingState />}>
      <CurrentlyReadingPageContent />
    </Suspense>
  );
}
