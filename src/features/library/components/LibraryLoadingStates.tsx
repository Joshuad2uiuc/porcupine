import type { Component } from 'solid-js';

import { typography } from '../../../shared/styles/tailwind-patterns';

interface LibraryLoadingStatesProps {
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

const LibraryLoadingStates: Component<LibraryLoadingStatesProps> = (props) => {
  return (
    <>
      {props.isLoading && (
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      )}

      {props.isError && (
        <div class="bg-semantic-error-50 dark:bg-semantic-error-900 border border-semantic-error-200 dark:border-semantic-error-800 text-semantic-error-700 dark:text-semantic-error-200 px-4 py-3 rounded mb-6">
          <p>Failed to load library</p>
          <button
            onClick={props.onRetry}
            class={`mt-2 px-3 py-1 bg-semantic-error-600 text-white rounded-md ${typography.smallText}`}
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
};

export default LibraryLoadingStates;
