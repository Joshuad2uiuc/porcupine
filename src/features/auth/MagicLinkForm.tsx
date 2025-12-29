import { createSignal, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import type { AuthField } from '../../shared/components/AuthForm';
import AuthForm from '../../shared/components/AuthForm';
import { useFormSubmission } from '../../shared/hooks';
import { forms, animations } from '../../shared/styles/tailwind-patterns';

interface MagicLinkFormProps {
  onSwitchToLogin: () => void;
}

export default function MagicLinkForm(props: MagicLinkFormProps) {
  const [successMessage, setSuccessMessage] = createSignal('');
  const [previewUrl, setPreviewUrl] = createSignal('');

  const { formData, loading, error, handleSubmit, updateField } = useFormSubmission(
    async(data: { email: string }) => {
      const result = await apiClient.sendMagicLink(data.email);

      setSuccessMessage(result.message);
      if (result.previewUrl) {
        setPreviewUrl(result.previewUrl);
        // Auto-open in dev mode
        window.open(result.previewUrl, '_blank');
      }
    },
    { email: '' },
    {
      resetOnSuccess: false,
      validateForm: (data) => {
        if (!data.email) {return 'Email is required';}
        if (!data.email.includes('@')) {return 'Please enter a valid email';}
        return null;
      }
    }
  );

  const fields: AuthField[] = [
    {
      id: 'email',
      label: 'Email address',
      type: 'email',
      autoComplete: 'email',
      value: formData().email,
      onInput: (value) => updateField('email', value),
      required: true,
    },
  ];

  const extraContent = (
    <Show when={successMessage()}>
      <div class={`rounded-md ${forms.successBg} p-4`}>
        <div class={`text-sm ${forms.successText}`}>
          {successMessage()}
        </div>
        <Show when={previewUrl()}>
          <div class="mt-2">
            <a
              href={previewUrl()}
              target="_blank"
              rel="noopener noreferrer"
              class={`text-sm text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 underline ${animations.colorTransition}`}
            >
              📧 View Email Preview (Dev Mode)
            </a>
          </div>
        </Show>
      </div>
    </Show>
  );

  return (
    <AuthForm
      title="Sign in with Magic Link"
      subtitle="Enter your email and we'll send you a magic link to sign in instantly."
      switchText="Prefer to use a password?"
      onSwitch={props.onSwitchToLogin}
      switchButtonLabel="Sign in with password"
      error={error()}
      fields={fields}
      onSubmit={(e) => {
        handleSubmit(e).catch(() => {
          // Error handled by component state
        });
      }}
      submitLabel="Send Magic Link"
      extraContent={extraContent}
      loading={loading()}
    />
  );
}
