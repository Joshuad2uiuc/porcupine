import { Show } from 'solid-js';

import { utils, buttons, animations } from '../../styles/tailwind-patterns';
import { getPasswordStrength } from '../../utils/passwordValidation';
import Icon from '../Icon';

import { ErrorMessages, SuccessMessage } from './FormMessages';
import PasswordField from './PasswordField';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import { usePasswordChangeForm } from './usePasswordChangeForm';

interface PasswordChangeFormProps {
  onPasswordChanged?: () => void
  class?: string
}

export function PasswordChangeForm(props: PasswordChangeFormProps) {
  const {
    currentPassword,
    setCurrentPassword,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    message,
    errors,
    showPasswords,
    handleSubmit,
    togglePasswordVisibility,
    isSubmitDisabled
  } = usePasswordChangeForm(() => props.onPasswordChanged?.());

  const passwordStrength = () => getPasswordStrength(newPassword());

  return (
    <div class={`${props.class ?? ''}`}>
      <form onSubmit={(e) => {
        handleSubmit(e).catch(() => {
          // Error handled by component state
        });
      }} class="space-y-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class={`text-lg font-semibold ${utils.textPrimary}`}>
            Change Password
          </h3>
          <button
            type="button"
            onClick={togglePasswordVisibility}
            class={`${buttons.ghost} text-sm`}
            title={showPasswords() ? 'Hide passwords' : 'Show passwords'}
          >
            <Icon name={showPasswords() ? 'eye-slash' : 'eye'} size={16} />
            {showPasswords() ? 'Hide' : 'Show'}
          </button>
        </div>

        <PasswordField
          id="current-password"
          label="Current Password"
          value={currentPassword()}
          onInput={setCurrentPassword}
          placeholder="Enter your current password"
          showPassword={showPasswords()}
          ariaDescribedBy="current-password-help"
        />

        <div class="space-y-2">
          <PasswordField
            id="new-password"
            label="New Password"
            value={newPassword()}
            onInput={setNewPassword}
            placeholder="Enter your new password"
            showPassword={showPasswords()}
            ariaDescribedBy="new-password-help"
          />

          <Show when={newPassword().length > 0}>
            <PasswordStrengthIndicator strength={passwordStrength()} />
          </Show>
        </div>

        <PasswordField
          id="confirm-password"
          label="Confirm New Password"
          value={confirmPassword()}
          onInput={setConfirmPassword}
          placeholder="Confirm your new password"
          showPassword={showPasswords()}
          ariaDescribedBy="confirm-password-help"
        />

        <ErrorMessages errors={errors()} />
        <SuccessMessage message={message()} />

        <button
          type="submit"
          disabled={isSubmitDisabled()}
          class={`${buttons.primary} w-full flex items-center justify-center gap-2 ${animations.colorTransition}`}
        >
          <Show when={loading()} fallback={<Icon name="key" size={18} />}>
            <div class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
          </Show>
          {loading() ? 'Changing Password...' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
