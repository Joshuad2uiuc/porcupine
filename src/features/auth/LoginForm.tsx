// External libraries
import { useNavigate } from '@solidjs/router';
import { createEffect, createSignal, Show } from 'solid-js';

// Internal modules
import { login, sendMagicLink } from '../../shared/auth';
import AuthForm from '../../shared/components/AuthForm';
import type { AuthField } from '../../shared/components/AuthForm';
import { NAVIGATION_DELAY_MS } from '../../shared/constants/ui';
import { useFormSubmission } from '../../shared/hooks';
import { utils, cards, forms, animations, typography } from '../../shared/styles/tailwind-patterns';

// Type imports


interface LoginFormProps {}

// Helper function to validate login form
function validateLoginForm(data: { email: string; password: string }): string | null {
  if (!data.email) {return 'Email is required';}
  if (!data.password) {return 'Password is required';}
  if (!data.email.includes('@')) {return 'Please enter a valid email';}
  return null;
}

// Helper function to create login form fields
function createLoginFields(
  formData: () => { email: string; password: string },
  updateField: (field: 'email' | 'password', value: string) => void
): AuthField[] {
  return [
    {
      id: 'email',
      label: 'Email address',
      type: 'email',
      autoComplete: 'email',
      value: formData().email,
      onInput: (value) => {
        updateField('email', value);
      },
      required: true,
    },
    {
      id: 'password',
      label: 'Password',
      type: 'password',
      autoComplete: 'current-password',
      value: formData().password,
      onInput: (value) => {
        updateField('password', value);
      },
      required: true,
    },
  ];
}

// Helper component for login success message
function LoginSuccessMessage() {
  return (
    <div class={`rounded-md ${forms.successBg} p-4`}>
      <div class={`text-sm ${forms.successText} flex items-center`}>
        <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2" />
        Login successful! Redirecting to your dashboard...
      </div>
    </div>
  );
}

// Helper component for remember me and forgot password section
function RememberMeSection() {
  return (
    <div class="flex items-center justify-between">
      <label class="flex items-center cursor-pointer">
        <input
          id="remember-me"
          name="remember-me"
          type="checkbox"
          class={`${forms.checkbox} ${animations.allTransition}`}
          aria-label="Remember me"
        />
        <span class={`ml-2 block text-sm ${utils.textSecondary}`}>
          Remember me
        </span>
      </label>
      <div class={typography.smallText}>
        <a href="/auth/forgot-password" class={'font-medium text-primary-600 hover:text-primary-500 ' +
          `dark:text-primary-400 dark:hover:text-primary-300 ${animations.colorTransition}`}>
          Forgot your password?
        </a>
      </div>
    </div>
  );
}

// Helper component for magic link success message
function MagicLinkSuccessMessage(props: {
  message: string;
  previewUrl: string;
}) {
  return (
    <div class={`rounded-md ${forms.successBg} p-4`}>
      <div class={`text-sm ${forms.successText}`}>
        {props.message}
      </div>
      <Show when={props.previewUrl}>
        <div class="mt-2">
          <a
            href={props.previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            class={`${typography.smallText} text-primary-600 hover:text-primary-500 ` +
              `dark:text-primary-400 dark:hover:text-primary-300 underline ${animations.colorTransition}`}
          >
            📧 View Email Preview (Dev Mode)
          </a>
        </div>
      </Show>
    </div>
  );
}

// Helper component for magic link button
function MagicLinkButton(props: {
  email: string;
  loading: boolean;
  onRequest: () => void;
}) {
  const isDisabled = () => {
    if (!props.email) {return true;}
    if (!props.email.includes('@')) {return true;}
    return props.loading;
  };

  return (
    <div class="text-center">
      <button
        type="button"
        onClick={() => { props.onRequest(); }}
        disabled={isDisabled()}
        class={'inline-flex items-center px-3 py-2 rounded-md border border-transparent ' +
          `${typography.smallText} font-medium text-primary-600 hover:text-primary-500 ` +
          `dark:text-primary-400 dark:hover:text-primary-300 disabled:${utils.textTertiary} ` +
          `disabled:cursor-not-allowed ${animations.colorTransition} hover:bg-primary-50 ` +
          'dark:hover:bg-primary-900/20 focus:outline-none focus:ring-2 focus:ring-primary-500 ' +
          'focus:ring-offset-2'}
      >
        {props.loading ? (
          <>
            <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600 mr-2" />
            Sending Magic Link...
          </>
        ) : (
          <>
            ✨ Send Magic Link
            <Show when={!props.email.includes('@')}>
              <span class="ml-1 text-xs">(enter email above first)</span>
            </Show>
          </>
        )}
      </button>

      <div class={`mt-1 text-xs ${utils.textTertiary}`}>
        No password required • Check your email for instant sign-in
      </div>
    </div>
  );
}

// Helper function to handle magic link request
function createMagicLinkHandler(
  formData: () => { email: string; password: string },
  setMagicLinkLoading: (value: boolean) => void,
  setMagicLinkSuccess: (value: string) => void,
  setMagicLinkPreviewUrl: (value: string) => void
) {
  return async() => {
    const email = formData().email;
    if (!email.includes('@')) {
      return;
    }

    setMagicLinkLoading(true);
    setMagicLinkSuccess('');
    setMagicLinkPreviewUrl('');

    const result = await sendMagicLink(email);

    if (!result.success) {
      setMagicLinkSuccess(`Error: ${result.error}`);
      setMagicLinkLoading(false);
      return;
    }

    setMagicLinkSuccess(result.data.message);
    if (result.data.previewUrl) {
      setMagicLinkPreviewUrl(result.data.previewUrl);
      window.open(result.data.previewUrl, '_blank');
    }

    setMagicLinkLoading(false);
  };
}

// Helper component for extra content section
function LoginExtraContent(props: {
  loginSuccess: () => boolean;
  magicLinkSuccess: () => string;
  magicLinkPreviewUrl: () => string;
  email: () => string;
  magicLinkLoading: () => boolean;
  onMagicLinkRequest: () => void;
}) {
  return (
    <div class="space-y-4">
      <Show when={props.loginSuccess()}>
        <LoginSuccessMessage />
      </Show>

      <RememberMeSection />

      <Show when={props.magicLinkSuccess()}>
        <MagicLinkSuccessMessage
          message={props.magicLinkSuccess()}
          previewUrl={props.magicLinkPreviewUrl()}
        />
      </Show>

      <div class="relative">
        <div class="absolute inset-0 flex items-center">
          <div class={`w-full border-t ${cards.border}`} />
        </div>
        <div class={`relative flex justify-center ${typography.smallText}`}>
          <span class={`px-2 ${cards.background} ${utils.textTertiary}`}>or</span>
        </div>
      </div>

      <MagicLinkButton
        email={props.email()}
        loading={props.magicLinkLoading()}
        onRequest={() => {
          props.onMagicLinkRequest();
        }}
      />
    </div>
  );
}

export default function LoginForm(_props: LoginFormProps) {
  const navigate = useNavigate();

  const [magicLinkSuccess, setMagicLinkSuccess] = createSignal('');
  const [magicLinkLoading, setMagicLinkLoading] = createSignal(false);
  const [magicLinkPreviewUrl, setMagicLinkPreviewUrl] = createSignal('');
  // Track login success for user feedback
  const [loginSuccess, setLoginSuccess] = createSignal(false);

  const { formData, loading, error, handleSubmit, updateField } = useFormSubmission(
    async(data: { email: string; password: string }) => {
      const result = await login(data.email, data.password);
      if (!result.success) {
        return Promise.reject(result.error instanceof Error ? result.error : new Error(String(result.error)));
      }
      setLoginSuccess(true);
      setTimeout(() => {
        navigate('/', { replace: true });
      }, NAVIGATION_DELAY_MS);
    },
    { email: '', password: '' },
    {
      resetOnSuccess: false,
      validateForm: validateLoginForm
    }
  );

  const handleMagicLinkRequest = createMagicLinkHandler(
    formData,
    setMagicLinkLoading,
    setMagicLinkSuccess,
    setMagicLinkPreviewUrl
  );

  // Reset login success when form changes
  createEffect(() => {
    if (formData().email || formData().password) {
      setLoginSuccess(false);
    }
  });

  const fields = createLoginFields(formData, updateField);

  const extraContent = (
    <LoginExtraContent
      loginSuccess={loginSuccess}
      magicLinkSuccess={magicLinkSuccess}
      magicLinkPreviewUrl={magicLinkPreviewUrl}
      email={() => formData().email}
      magicLinkLoading={magicLinkLoading}
      onMagicLinkRequest={() => {
        handleMagicLinkRequest().catch(() => {
          // Error handled by component state
        });
      }}
    />
  );

  return (
    <AuthForm
      title="Sign in to your account"
      switchText="Don't have an account?"
      switchLink="/register"
      switchButtonLabel="Sign up"
      error={error()}
      fields={fields}
      onSubmit={(e) => { handleSubmit(e).catch(() => {}); }}
      submitLabel="Sign in"
      extraContent={extraContent}
      loading={loading() || loginSuccess()}
    />
  );
}
