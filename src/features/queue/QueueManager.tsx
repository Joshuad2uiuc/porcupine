import { createSignal, Show, For, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import { Card, Button, Input } from '../../shared/components';
import { textTruncation, status, typography, utils } from '../../shared/styles/tailwind-patterns';
import type { ContentItem } from '../../shared/types/content';
import { handleApiCall } from '../../shared/utils/errorHandling';

interface QueueManagerProps {
  darkMode?: boolean;
  onAddToQueue?: (content: ContentItem) => void;
}

// Helper component for error message
function ErrorMessage(props: {
  error: string;
  onDismiss: () => void;
}) {
  return (
    <div class={`mb-4 p-3 rounded-md ${status.error}`}>
      <div class="flex">
        <div class="flex-shrink-0">
          <i class="ph ph-warning-circle h-5 w-5" />
        </div>
        <div class="ml-3">
          <p class={typography.smallText}>{props.error}</p>
        </div>
        <div class="ml-auto pl-3">
          <button
            type="button"
            onClick={() => props.onDismiss()}
            aria-label="Dismiss error"
            class="inline-flex rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2"
          >
            <i class="ph ph-x h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper component for loading state
function LoadingState() {
  return (
    <div class="text-center py-8">
      <i class={`ph ph-spinner ${typography.heroTitle} animate-spin ${utils.textQuaternary}`} />
      <p class={`mt-2 ${utils.textSecondary} dark:${utils.textQuaternary}`}>
        Searching...
      </p>
    </div>
  );
}

// Helper component for empty state
function EmptyState(props: {
  searchQuery: string;
}) {
  return (
    <div class={`text-center py-8 ${utils.textTertiary}`}>
      <i class={`ph ph-queue ${typography.heroTitle} mb-2`} />
      <Show when={props.searchQuery}>
        <p>No results found for "{props.searchQuery}"</p>
        <p class={`${typography.smallText} mt-1`}>
          Try searching with different keywords
        </p>
      </Show>
      <Show when={!props.searchQuery}>
        <p>Popular content will appear here</p>
        <p class={`${typography.smallText} mt-1`}>
          Or search for specific content to add to your queue
        </p>
      </Show>
    </div>
  );
}

// Helper component for search result item
function SearchResultItem(props: {
  content: ContentItem;
  isInQueue: boolean;
  onAddToQueue: () => void;
  onRemoveFromQueue: () => void;
}) {
  return (
    <Card>
      <div class="p-4 flex items-center justify-between">
        <div class="flex-1">
          <h4 class={`font-medium ${utils.textPrimary}`}>
            {props.content.title}
          </h4>
          <p class={`${typography.smallText} ${utils.textSecondary}`}>
            {props.content.author.name} · {props.content.type}
            {props.content.readingTime && (
              <span class="ml-2">· {props.content.readingTime} min read</span>
            )}
          </p>
          <Show when={props.content.description}>
            <p class={`${textTruncation.description} mt-1`}>
              {props.content.description}
            </p>
          </Show>
        </div>
        <div class="ml-4">
          <Show
            when={!props.isInQueue}
            fallback={
              <Button
                variant="secondary"
                size="sm"
                onClick={props.onRemoveFromQueue}
              >
                <i class="ph ph-check-circle mr-2" />
                In Queue
              </Button>
            }
          >
            <Button
              variant="primary"
              size="sm"
              onClick={props.onAddToQueue}
            >
              <i class="ph ph-queue mr-2" />
              Add to Queue
            </Button>
          </Show>
        </div>
      </div>
    </Card>
  );
}

// Helper function to load initial content
async function loadInitialContent(
  setLoading: (value: boolean) => void,
  setError: (value: string | null) => void,
  setSearchResults: (value: ContentItem[]) => void
) {
  setLoading(true);
  setError(null);

  const results = await handleApiCall(
    () => apiClient.searchContent(''),
    'QueueManager.onMount',
    (_error) => {
      setError('Failed to load content. Please try again.');
    }
  );

  const searchData = Array.isArray(results) ? results : results.results;
  setSearchResults(searchData);
  setLoading(false);
}

// Helper function to perform search
async function performSearch(
  query: string,
  setLoading: (value: boolean) => void,
  setError: (value: string | null) => void,
  setSearchResults: (value: ContentItem[]) => void
) {
  setLoading(true);
  setError(null);

  const results = await handleApiCall(
    () => apiClient.searchContent(query),
    'QueueManager.handleSearch',
    (_error) => {
      setError('Search failed. Please try again.');
      setSearchResults([]);
    }
  );

  const searchData = Array.isArray(results) ? results : results.results;
  setSearchResults([...searchData]);
  setLoading(false);
}

// Helper component for search input section
function SearchInputSection(props: {
  searchQuery: () => string;
  onSearchQueryChange: (value: string) => void;
  onSearch: () => void;
  loading: () => boolean;
}) {
  return (
    <div class="flex gap-4 mb-6">
      <div class="flex-1">
        <Input
          type="text"
          placeholder="Search for content to add to your queue..."
          value={props.searchQuery()}
          onInput={(e) => {
            const value = e.currentTarget.value;
            props.onSearchQueryChange(value);
          }}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              props.onSearch();
            }
          }}
          aria-label="Search content to add to queue"
        />
      </div>
      <Button
        onClick={props.onSearch}
        disabled={props.loading()}
      >
        <i class={`ph ${props.loading() ? 'ph-spinner' : 'ph-magnifying-glass'} mr-2`} />
        Search
      </Button>
    </div>
  );
}

// Helper component for search results list
function SearchResultsList(props: {
  searchResults: () => ContentItem[];
  queuedItems: () => Set<string>;
  onAddToQueue: (content: ContentItem) => void;
  onRemoveFromQueue: (contentId: string) => void;
}) {
  return (
    <div class="space-y-4">
      <h3 class={`font-medium ${utils.textPrimary}`}>
        Found {props.searchResults().length} results
      </h3>

      <div class="grid gap-4">
        <For each={props.searchResults()}>
          {(content) => (
            <SearchResultItem
              content={content}
              isInQueue={props.queuedItems().has(content.id)}
              onAddToQueue={() => {
                props.onAddToQueue(content);
              }}
              onRemoveFromQueue={() => {
                props.onRemoveFromQueue(content.id);
              }}
            />
          )}
        </For>
      </div>
    </div>
  );
}

export function QueueManager(props: QueueManagerProps) {
  const [searchQuery, setSearchQuery] = createSignal('');
  const [searchResults, setSearchResults] = createSignal<ContentItem[]>([]);
  const [loading, setLoading] = createSignal(false);
  const [queuedItems, setQueuedItems] = createSignal<Set<string>>(new Set());
  const [error, setError] = createSignal<string | null>(null);

  // Load initial content on mount
  onMount(() => {
    loadInitialContent(setLoading, setError, setSearchResults).catch(() => {
      // Error handled by component state
    });
  });

  // Search for content
  const handleSearch = async() => {
    const query = searchQuery().trim();
    await performSearch(query, setLoading, setError, setSearchResults);
  };

  // Add content to queue
  const handleAddToQueue = async(content: ContentItem) => {
    await handleApiCall(
      () => apiClient.addToQueue(content.id),
      'QueueManager.handleAddToQueue',
      (_error) => {
        setError(`Failed to add "${content.title}" to queue. Please try again.`);
      }
    );

    setQueuedItems(prev => new Set([...prev, content.id]));
    if (props.onAddToQueue) {
      props.onAddToQueue(content);
    }
  };

  // Remove from queue
  const handleRemoveFromQueue = async(contentId: string) => {
    await handleApiCall(
      () => apiClient.removeFromQueue(contentId),
      'QueueManager.handleRemoveFromQueue',
      (_error) => {
        setError('Failed to remove content from queue. Please try again.');
      }
    );

    setQueuedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(contentId);
      return newSet;
    });
  };

  return (
    <div class="space-y-6">
      {/* Search Section */}
      <Card>
        <div class="p-6">
          <h2 class={`${typography.sectionTitle} font-semibold mb-4`}>Add to Reading Queue</h2>

          {/* Error Message */}
          <Show when={error()}>
            <ErrorMessage
              error={error() ?? ''}
              onDismiss={() => setError(null)}
            />
          </Show>

          <SearchInputSection
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            onSearch={() => {
              handleSearch().catch(() => {
                // Error handled by component state
              });
            }}
            loading={loading}
          />

          {/* Search Results */}
          <Show when={loading()}>
            <LoadingState />
          </Show>

          <Show when={!loading() && searchResults().length > 0}>
            <SearchResultsList
              searchResults={searchResults}
              queuedItems={queuedItems}
              onAddToQueue={(content) => {
                handleAddToQueue(content).catch(() => {
                  // Error handled by component state
                });
              }}
              onRemoveFromQueue={(contentId) => {
                handleRemoveFromQueue(contentId).catch(() => {
                  // Error handled by component state
                });
              }}
            />
          </Show>

          <Show when={!loading() && searchResults().length === 0}>
            <EmptyState searchQuery={searchQuery()} />
          </Show>
        </div>
      </Card>
    </div>
  );
}
