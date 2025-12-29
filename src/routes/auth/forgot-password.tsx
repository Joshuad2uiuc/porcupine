import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { createSignal } from 'solid-js';

import ForgotPasswordForm from '../../features/auth/ForgotPasswordForm';
import LoginForm from '../../features/auth/LoginForm';
import SignupForm from '../../features/auth/SignupForm';
import { utils, typography } from '../../shared/styles/tailwind-patterns';

type AuthMode = 'forgot-password' | 'login' | 'signup';

export default function ForgotPasswordPage() {
  const [authMode, setAuthMode] = createSignal<AuthMode>('forgot-password');
  const navigate = useNavigate();

  const handleSwitchToLogin = () => setAuthMode('login');
  const handleSwitchToForgotPassword = () => setAuthMode('forgot-password');

  const renderAuthForm = () => {
    switch (authMode()) {
      case 'forgot-password':
        return <ForgotPasswordForm onSwitchToLogin={handleSwitchToLogin} />;
      case 'login':
        return <LoginForm />;
      case 'signup':
        return <SignupForm />;
      default:
        return <ForgotPasswordForm onSwitchToLogin={handleSwitchToLogin} />;
    }
  };

  return (
    <>
      <Title>Reset Password - Porcupine</Title>
      <div class={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${utils.pageBackground}`}>
        <div class="max-w-md w-full space-y-8">
          {renderAuthForm()}

          {/* Additional navigation */}
          <div class="text-center space-y-2">
            {authMode() !== 'forgot-password' && (
              <button
                onClick={handleSwitchToForgotPassword}
                class={`${typography.smallText} font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 underline`}
              >
                Forgot password?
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
