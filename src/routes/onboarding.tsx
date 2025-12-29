import { useNavigate } from '@solidjs/router';
import { onMount } from 'solid-js';

import { currentUser } from '../shared/auth';
import { Button, Icon } from '../shared/components';
import { utils, cards, buttons, shadows, animations, typography } from '../shared/styles/tailwind-patterns';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const user = currentUser();

  // Redirect if not authenticated
  onMount(() => {
    if (!user) {
      navigate('/login');
    }
  });

  const handleGetStarted = () => {
    navigate('/');
  };

  return (
    <div class={`min-h-screen ${utils.pageBackground} px-4 sm:px-6 lg:px-8 py-12`}>
      <div class="max-w-content mx-auto">
        <div class={`${cards.background} rounded-lg ${shadows.sm} p-8 text-center`}>
          <div class="mb-6">
            <div class="mx-auto w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mb-4">
              <Icon name="book" size={32} class="text-primary-600 dark:text-primary-400" />
            </div>
            <h1 class={`${typography.pageTitle} mb-2`}>
              Welcome to Porcupine, {user?.name}!
            </h1>
            <p class={`${typography.bodyText} max-w-reading mx-auto mb-6`}>
              Your personal reading companion for tracking books, articles, and discovering new content.
              Start by adding content to your library or exploring what others are reading.
            </p>
            <p class={`${typography.bodyText} max-w-reading mx-auto text-sm opacity-75`}>
              You can import your existing library from services like Libib, Goodreads, or Instapaper
              anytime from your Settings page.
            </p>
          </div>

          <Button
            onClick={handleGetStarted}
            class={`${buttons.primary} px-6 py-3 ${animations.colorTransition}`}
          >
            Get Started
            <Icon name="arrow-right" size={16} class="ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}