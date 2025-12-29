import Button from '../../../shared/components/Button';
import Icon from '../../../shared/components/Icon';
import { status } from '../../../shared/styles/tailwind-patterns';

interface CurrentlyReadingErrorStateProps {
  error: string | null;
  onRetry: () => void;
}

export function CurrentlyReadingErrorState(props: CurrentlyReadingErrorStateProps) {
  return (
    <div class={`${status.error} border rounded-lg p-4`}>
      <div class="flex items-center gap-2 mb-2">
        <Icon name="exclamation-triangle" size={20} />
        <span class="font-semibold">Error</span>
      </div>
      <p>{props.error}</p>
      <Button
        variant="outline"
        size="sm"
        onClick={props.onRetry}
        class="mt-3"
      >
        Try Again
      </Button>
    </div>
  );
}
