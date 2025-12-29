import { cards, utils, typography } from '../../../shared/styles/tailwind-patterns';

interface SearchEmptyStateProps {
  query: string;
}

export function SearchEmptyState(props: SearchEmptyStateProps) {
  return (
    <div class="p-6 text-center">
      <div class={'inline-flex items-center justify-center w-16 h-16 rounded-full ' +
        `${cards.background} ${utils.textTertiary} mb-4`}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>
      <h3 class={`${typography.subsectionTitle} mb-2`}>No Results Found</h3>
      <p class={typography.bodyText}>
        We couldn't find any matches for "{props.query}"
      </p>
      <div class="mt-4">
        <h4 class={`${typography.smallText} font-medium mb-2`}>Suggestions:</h4>
        <ul class={`${typography.smallText} list-disc list-inside`}>
          <li>Check for typos in your search</li>
          <li>Try using more general keywords</li>
          <li>Try different filters</li>
        </ul>
      </div>
    </div>
  );
}
