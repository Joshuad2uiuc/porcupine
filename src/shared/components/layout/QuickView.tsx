import type { JSX } from 'solid-js';

import { QuickQueue, CurrentlyReading } from '../../../features/queue';
import { shadows } from '../../styles/tailwind-patterns';

interface QuickViewProps {
  class?: string;
}

/**
 * QuickView component that displays on the right side of the layout.
 * Contains quick access features like reading queue and can be extended for more functionality.
 */
export default function QuickView(props: QuickViewProps): JSX.Element {
  return (
    <aside class={`md:w-72 lg:w-80 shrink-0 pt-4 pr-6 pb-20 ${props.class ?? ''}`}>
      {/* Currently Reading */}
      <div class="mb-6">
        <CurrentlyReading class={shadows.sm} />
      </div>

      {/* Quick Queue */}
      <div class="mb-6">
        <QuickQueue class={shadows.sm} />
      </div>

      {/* Additional quick view components can be added here in the future */}
    </aside>
  );
}