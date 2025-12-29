import { A } from '@solidjs/router';

import Button from '../../../shared/components/Button';
import Icon from '../../../shared/components/Icon';
import { utils, typography } from '../../../shared/styles/tailwind-patterns';

export function CurrentlyReadingEmptyState() {
  return (
    <div class="text-center py-16">
      <div class={`rounded-full h-16 w-16 mx-auto flex items-center justify-center mb-4 ${utils.accentBackground} dark:${utils.surfaceBackground}`}>
        <Icon name="book-open" size={24} class={utils.textTertiary} />
      </div>
      <h3 class={`${typography.headingLg} mb-2 ${utils.textPrimary}`}>
        No content currently reading
      </h3>
      <p class={`${typography.smallText} ${utils.textSecondary} mb-4`}>
        Start reading some content to see it here
      </p>
      <A href="/search">
        <Button variant="primary" size="md">
          <Icon name="magnifying-glass" size={16} />
          Find content
        </Button>
      </A>
    </div>
  );
}
