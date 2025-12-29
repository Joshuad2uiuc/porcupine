import { status, typography } from '../../../shared/styles/tailwind-patterns';

interface SearchErrorStateProps {
  error: string;
}

export function SearchErrorState(props: SearchErrorStateProps) {
  return (
    <div class="p-6 text-center">
      <div class={'inline-flex items-center justify-center w-16 h-16 rounded-full ' +
        `${status.error} mb-4`}>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 class={`${typography.subsectionTitle} mb-2`}>Search Error</h3>
      <p class={typography.bodyText}>{props.error}</p>
    </div>
  );
}
