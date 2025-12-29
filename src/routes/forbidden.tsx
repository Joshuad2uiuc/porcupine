import { A, useNavigate } from '@solidjs/router';
import { Show, onMount } from 'solid-js';

import { checkAuth, currentUser, isLoading } from '../shared/auth';
import { utils, typography, status, layouts, buttons } from '../shared/styles/tailwind-patterns';

/**
 * 403 Forbidden page
 * Shown when an authenticated user tries to access content they don't have permission for
 */
export default function Forbidden() {
  const navigate = useNavigate();

  // Check if the user is authenticated (client-side only)
  onMount(() => {
    checkAuth().then((user) => {
      // If not authenticated, redirect to the restricted page
      if (!user) {
        navigate('/restricted', { replace: true });
      }
    }).catch(() => {
      // Error handled silently
    });
  });

  return (
    <Show when={!isLoading()} fallback={
        <div class={`${layouts.pageContainer} flex items-center justify-center min-h-screen`}>
          <div class={`text-center ${utils.textSecondary}`}>
            Loading...
          </div>
        </div>
      }>
      <Show when={currentUser()}>
        <div class={`${layouts.pageContainer} flex items-center justify-center min-h-screen`}>
          <div class="max-w-md w-full text-center">
            <svg class={`h-16 w-16 mx-auto ${status.errorText}`} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>

            <h2 class={`mt-6 text-center ${typography.pageTitle} ${utils.textPrimary}`}>
              Access Denied
            </h2>

            <p class={`mt-4 ${utils.textSecondary}`}>
              You don't have permission to access this content.
            </p>

            <div class="mt-8">
              <A
                href="/"
                class={`inline-flex items-center justify-center ${buttons.primary}`}
              >
                Return to Home
              </A>
            </div>
          </div>
        </div>
      </Show>
    </Show>
  );
}
