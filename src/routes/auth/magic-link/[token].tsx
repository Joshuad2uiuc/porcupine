import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { onMount } from 'solid-js';

import { utils } from '../../../shared/styles/tailwind-patterns';

/**
 * This page is no longer needed as magic links now perform direct 302 redirects
 * Magic link URLs point directly to /api/auth/magic-link/{token} which handles authentication and redirect
 * This page is kept as a fallback in case users navigate here directly
 */
export default function MagicLinkValidationPage() {
  const navigate = useNavigate();

  onMount(() => {
    // Redirect to login page since magic links now work directly
    navigate('/login', { replace: true });
  });

  return (
    <>
      <Title>Magic Link - Porcupine</Title>
      <div class={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${utils.pageBackground}`}>
        <div class="max-w-md w-full space-y-8">
          <div class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto" />
            <h2 class={`mt-6 text-center text-2xl font-bold ${utils.textPrimary}`}>
              Redirecting...
            </h2>
            <p class={`mt-2 text-center text-sm ${utils.textSecondary}`}>
              Magic links now work directly. Redirecting to login page.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
