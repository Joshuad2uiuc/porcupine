import { typography } from '../../../shared/styles/tailwind-patterns';

export function SearchLoadingState() {
  return (
    <div class="flex flex-col items-center justify-center p-8">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4" />
      <p class={typography.bodyText}>Searching...</p>
    </div>
  );
}
