import { createSignal, Show } from 'solid-js';

import type { AuthField } from '../../../shared/components/AuthForm';
import AuthForm from '../../../shared/components/AuthForm';
import { useFormSubmission } from '../../../shared/hooks';
import { forms, animations } from '../../../shared/styles/tailwind-patterns';

interface EmailLinkFormProps {
  title: string;
  subtitle?: string;
  submitLabel: string;
  switchText: string;
  switchButtonLabel: string;
  onSwitch: () => void;
  sendEmailLink: (email: string) => Promise<{ message: string; previewUrl?: string }>;
}

/**
 * Shared component for email-based authentication flows (magic links, password reset, etc.)
 * Handles email input, submission, and success states with dev mode preview URL support
 */
export default function EmailLinkForm(props: EmailLinkFormProps) {
  const [successMessage, setSuccessMessage] = createSignal('');
  const [previewUrl, setPreviewUrl] = createSignal('');

  const { formData, loading, error, handleSubmit, updateField } = useFormSubmission(
    async(data: { email: string }) => {
      const result = await props.sendEmailLink(data.email);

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
      title={props.title}
      subtitle={props.subtitle}
      switchText={props.switchText}
      onSwitch={props.onSwitch}
      switchButtonLabel={props.switchButtonLabel}
      error={error()}
      fields={fields}
      onSubmit={(e) => {
        handleSubmit(e).catch(() => {
          // Error handled by component state
        });
      }}
      submitLabel={props.submitLabel}
      extraContent={extraContent}
      loading={loading()}
    />
  );
}

