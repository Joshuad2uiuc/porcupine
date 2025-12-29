import { A } from '@solidjs/router';

import { utils, animations } from '../shared/styles/tailwind-patterns';

export default function Landing() {
  return (
    <div class={`min-h-screen ${utils.pageBackground} flex items-center justify-center px-4`}>
      <div class="max-w-2xl w-full text-center space-y-8">
        <div>
          <h1 class={`text-6xl font-bold ${utils.textPrimary} mb-6`}>
            Porcupine
          </h1>
          <p class={`text-2xl ${utils.textSecondary} mb-12`}>
            Your space before the internet
          </p>
        </div>

        <div>
          <A
            href="/login"
            class={`text-lg ${utils.textTertiary} hover:${utils.textPrimary} ${animations.colorTransition} cursor-pointer`}
          >
            Log in or sign up
          </A>
        </div>
      </div>
    </div>
  );
}
