import { useNavigate, useParams } from '@solidjs/router';
import { createSignal, Show, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import type { AuthField } from '../../shared/components/AuthForm';
import AuthForm from '../../shared/components/AuthForm';
import { useFormSubmission } from '../../shared/hooks';
import { utils, cards, buttons, typography } from '../../shared/styles/tailwind-patterns';

interface UserInfo {
  email: string;
  name: string;
  handle: string;
}

const MIN_PASSWORD_LENGTH = 8;

// Helper function to validate password reset form
function validatePasswordReset(data: {
  password: string;
  confirmPassword: string;
}): string | null {
  if (!data.password) {return 'Password is required';}
  if (data.password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`;
  }
  if (!data.confirmPassword) {return 'Please confirm your password';}
  if (data.password !== data.confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
}

// Helper component for loading state
function LoadingState() {
  return (
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto" />
      <p class={`mt-4 ${utils.textSecondary}`}>
        Validating reset link...
      </p>
    </div>
  );
}

// Helper component for error state
function ErrorState(props: {
  error: string;
  onReturn: () => void;
}) {
  return (
    <div class="text-center">
      <div class="mx-auto h-12 w-12 text-semantic-error-600 dark:text-semantic-error-400">
        <svg fill="none" stroke="currentColor" viewBox="0 0 48 48">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8l24 24m0-24L12 32"/>
        </svg>
      </div>
      <h2 class={`mt-6 text-center text-3xl font-extrabold ${utils.textPrimary}`}>
        Invalid Reset Link
      </h2>
      <p class={`mt-2 text-center ${typography.smallText} ${utils.textSecondary}`}>
        {props.error}
      </p>
      <div class="mt-6">
        <button
          onClick={() => { props.onReturn(); }}
          class={buttons.primary}
        >
          Return to Sign In
        </button>
      </div>
    </div>
  );
}

// Helper function to create password reset form fields
function createPasswordResetFields(
  formData: () => { password: string; confirmPassword: string },
  updateField: (field: 'password' | 'confirmPassword', value: string) => void
): AuthField[] {
  return [
    {
      id: 'password',
      label: 'New Password',
      type: 'password',
      autoComplete: 'new-password',
      value: formData().password,
      onInput: (value) => updateField('password', value),
      required: true,
    },
    {
      id: 'confirmPassword',
      label: 'Confirm New Password',
      type: 'password',
      autoComplete: 'new-password',
      value: formData().confirmPassword,
      onInput: (value) => updateField('confirmPassword', value),
      required: true,
    },
  ];
}

export default function ResetPasswordForm() {
  const params = useParams();
  const navigate = useNavigate();
  // Auth actions handled via simple auth module

  const [userInfo, setUserInfo] = createSignal<UserInfo | null>(null);
  const [tokenError, setTokenError] = createSignal('');
  const [loadingToken, setLoadingToken] = createSignal(true);

  // Validate token on mount
  onMount(() => {
    const validateToken = async() => {
      const token = params.token;

      if (!token) {
        setTokenError('Invalid reset link - no token found');
        setLoadingToken(false);
        return;
      }

      const result = await apiClient.validatePasswordResetToken(token);
      setUserInfo(result.user);
      setLoadingToken(false);
    };

    validateToken().catch(() => {
      // Error handled by component state
    });
  });

  const { formData, loading, error, handleSubmit, updateField } = useFormSubmission(
    async(data: { password: string; confirmPassword: string }) => {
      const token = params.token;
      if (!token) {
        return { success: false, error: 'No reset token found' };
      }

      await apiClient.resetPassword(token, data.password);

      // Session is automatically managed via HTTP-only cookies
      // Navigate to main app
      navigate('/');
      return { success: true };
    },
    { password: '', confirmPassword: '' },
    {
      resetOnSuccess: false,
      validateForm: validatePasswordReset
    }
  );

  const fields = createPasswordResetFields(formData, updateField);

  const extraContent = (
    <Show when={userInfo()}>
      <div class={`rounded-md p-4 ${cards.background} border ${utils.border}`}>
        <div class={`text-sm ${utils.textSecondary}`}>
          <p><strong>Account:</strong> {userInfo()?.name} (@{userInfo()?.handle})</p>
          <p><strong>Email:</strong> {userInfo()?.email}</p>
        </div>
      </div>
    </Show>
  );

  return (
    <div class={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${utils.pageBackground}`}>
      <div class="max-w-md w-full space-y-8">

        {/* Loading State */}
        <Show when={loadingToken()}>
          <LoadingState />
        </Show>

        {/* Error State */}
        <Show when={tokenError()}>
          <ErrorState
            error={tokenError()}
            onReturn={() => {
              navigate('/login');
            }}
          />
        </Show>

        {/* Success State - Password Reset Form */}
        <Show when={!loadingToken() && !tokenError() && userInfo()}>
          <AuthForm
            title="Set New Password"
            subtitle="Enter your new password below to complete the reset process."
            error={error()}
            fields={fields}
            onSubmit={(e) => {
              handleSubmit(e).catch(() => {
                // Error handled by component state
              });
            }}
            submitLabel="Update Password"
            extraContent={extraContent}
            loading={loading()}
          />
        </Show>

      </div>
    </div>
  );
}
