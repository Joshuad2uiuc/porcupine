import type { Component } from 'solid-js';

import PublicLayout from '../shared/components/layout/PublicLayout';
import { utils, typography, buttons, animations } from '../shared/styles/tailwind-patterns';

const RestrictedPage: Component = () => {
  return (
    <PublicLayout>
      <div class="text-center max-w-2xl mx-auto">
        <div class="flex flex-col items-center justify-center">
          <svg class={`h-16 w-16 mx-auto ${utils.textQuaternary} mb-6`} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
          </svg>

          <h1 class={`${typography.heroTitle} ${utils.textPrimary}`}>
            Access Restricted
          </h1>

          <p class={`${typography.bodyText} ${utils.textSecondary} mb-8`}>
            You need to be logged in to access this content.
          </p>

          <div class="space-y-4">
            <p class={utils.textTertiary}>
              Please log in to your account or create a new one to continue.
            </p>

            <div class="flex gap-4 justify-center">
              <a
                href="/login"
                class={`inline-block px-6 py-3 ${buttons.primary} rounded-md ${animations.colorTransition}`}
              >
                Log In
              </a>
              <a
                href="/register"
                class={`inline-block px-6 py-3 ${buttons.secondary} rounded-md ${animations.colorTransition}`}
              >
                Create Account
              </a>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

export default RestrictedPage;
