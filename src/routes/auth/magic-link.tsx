import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { createSignal } from 'solid-js';

import LoginForm from '../../features/auth/LoginForm';
import MagicLinkForm from '../../features/auth/MagicLinkForm';
import SignupForm from '../../features/auth/SignupForm';
import { utils, typography } from '../../shared/styles/tailwind-patterns';

type AuthMode = 'magic-link' | 'login' | 'signup';

export default function MagicLinkPage() {
  const [authMode, setAuthMode] = createSignal<AuthMode>('magic-link');
  const navigate = useNavigate();

  const handleSwitchToLogin = () => setAuthMode('login');
  const handleSwitchToMagicLink = () => setAuthMode('magic-link');

  const renderAuthForm = () => {
    switch (authMode()) {
      case 'magic-link':
        return <MagicLinkForm onSwitchToLogin={handleSwitchToLogin} />;
      case 'login':
        return <LoginForm />;
      case 'signup':
        return <SignupForm />;
      default:
        return <MagicLinkForm onSwitchToLogin={handleSwitchToLogin} />;
    }
  };

  return (
    <>
      <Title>Magic Link - Porcupine</Title>
      <div class={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${utils.pageBackground}`}>
        <div class="max-w-md w-full space-y-8">
          {renderAuthForm()}

          {/* Additional navigation */}
          <div class="text-center space-y-2">
            {authMode() !== 'magic-link' && (
              <button
                onClick={handleSwitchToMagicLink}
                class={`${typography.smallText} font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 underline`}
              >
                Try Magic Link instead
              </button>
            )}
            <div>
              <button
                onClick={() => navigate('/')}
                class={`${typography.smallText} ${utils.textSecondary} hover:${utils.textPrimary}`}
              >
                ← Back to home
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
