import { A, useNavigate } from '@solidjs/router';
import { Show, onMount } from 'solid-js';

import { checkAuth, currentUser, isLoading } from '../shared/auth';
import { utils, typography, layouts, buttons } from '../shared/styles/tailwind-patterns';

// For authenticated users, this shows a 404 page
// For non-authenticated users, they get redirected to the restricted page
export default function NotFound() {
  const navigate = useNavigate();

  // Check if the user is authenticated (client-side only)
  onMount(() => {
    checkAuth().then((user) => {
      // If not authenticated, redirect to the restricted page
      if (!user) {
        navigate('/restricted', { replace: true });
      }
    }).catch((error) => {
      console.error('Error checking auth status:', error);
      // If there's an error checking auth, redirect to restricted page as fallback
      navigate('/restricted', { replace: true });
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
            <svg class={`h-16 w-16 mx-auto opacity-50 ${utils.textSecondary}`} viewBox="0 0 166 155.3" xmlns="http://www.w3.org/2000/svg">
              <path d="M163 35S110-4 69 5l-3 1c-6 2-11 5-14 9l-2 3-15 26 26 5c11 7 25 10 38 7l46 9 18-30z" fill="#76b3e1"/>
              <path d="M52 35l-4 1c-17 5-22 21-13 35 10 13 31 20 48 15l62-21S92 26 52 35z" fill="#518ac8"/>
              <path d="M134 80a45 45 0 00-48-15L24 85 4 120l112 19 20-36c4-7 3-15-2-23z" fill="#315aa9"/>
              <path d="M114 115a45 45 0 00-48-15L4 120s53 40 94 30l3-1c17-5 23-21 13-34z" fill="#1a336b"/>
            </svg>

            <h2 class={`mt-6 text-center ${typography.pageTitle} ${utils.textPrimary}`}>
              Page Not Found
            </h2>

            <p class={`mt-4 ${utils.textSecondary}`}>
              The page you're looking for doesn't exist.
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
