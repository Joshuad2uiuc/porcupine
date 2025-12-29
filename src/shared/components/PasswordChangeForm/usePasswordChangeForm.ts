import { createSignal } from 'solid-js';

import { apiClient } from '../../../api/client';
import { validatePasswordChange } from '../../utils/passwordValidation';

export function usePasswordChangeForm(onPasswordChanged?: () => void) {
  const [currentPassword, setCurrentPassword] = createSignal('');
  const [newPassword, setNewPassword] = createSignal('');
  const [confirmPassword, setConfirmPassword] = createSignal('');
  const [loading, setLoading] = createSignal(false);
  const [message, setMessage] = createSignal('');
  const [errors, setErrors] = createSignal<string[]>([]);
  const [showPasswords, setShowPasswords] = createSignal(false);

  const handleSubmit = async(e: Event) => {
    e.preventDefault();

    setMessage('');
    setErrors([]);
    setLoading(true);

    const currentPwd = currentPassword();
    const newPwd = newPassword();
    const confirmPwd = confirmPassword();

    const validation = validatePasswordChange({
      currentPassword: currentPwd,
      newPassword: newPwd,
      confirmPassword: confirmPwd
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      setLoading(false);
      return;
    }

    const result = await apiClient.changePassword(currentPwd, newPwd, confirmPwd).catch(() => {
      setErrors(['Failed to change password. Please try again.']);
      setLoading(false);
      return null;
    });

    if (result !== null) {
      setMessage('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onPasswordChanged?.();
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPasswords(!showPasswords());
  };

  const isSubmitDisabled = () => {
    const isLoading = loading();
    const hasCurrentPassword = currentPassword();
    const hasNewPassword = newPassword();
    const hasConfirmPassword = confirmPassword();
    const allPasswordsPresent = hasCurrentPassword && hasNewPassword && hasConfirmPassword;
    return isLoading || !allPasswordsPresent;
  };

  return {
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
  };
}
