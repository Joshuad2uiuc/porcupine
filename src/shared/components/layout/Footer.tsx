import { A } from '@solidjs/router';
import type { JSX } from 'solid-js';

import { utils, cards, animations, shadows, typography } from '../../styles/tailwind-patterns';

export default function Footer(): JSX.Element {
  return (
    <footer class={`
      w-full mt-auto
      ${cards.background} 
      border-t ${cards.border}
      ${shadows.sm}
    `}>
      <div class="max-w-7xl mx-auto px-4 py-3">
        {/* Compact Footer Content */}
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <div class={`${typography.smallText} ${utils.textTertiary}`}>
            © {new Date().getFullYear()} Porcupine. All rights reserved.
          </div>

          <div class={`hidden sm:block w-px h-4 ${utils.borderLight}`} />

          <div class={`flex items-center space-x-4 ${typography.smallText}`}>
            <span class={utils.textTertiary}>
              Built with SolidJS
            </span>
            <A
              href="/numbers"
              class={`${utils.textSecondary} hover:${utils.textPrimary} ${animations.colorTransition}`}
            >
              📊 Dashboard
            </A>
          </div>
        </div>
      </div>
    </footer>
  );
}