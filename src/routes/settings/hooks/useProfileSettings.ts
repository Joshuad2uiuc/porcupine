import { createSignal, onMount } from 'solid-js';

import { apiClient } from '../../../api/client';
import { TOAST_DURATION_LONG } from '../../../shared/constants/ui';

interface ProfileSettings {
  displayName: string;
}

export function useProfileSettings() {
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [settings, setSettings] = createSignal<ProfileSettings>({
    displayName: ''
  });
  const [displayName, setDisplayName] = createSignal('');
  const [saveLoading, setSaveLoading] = createSignal(false);
  const [saveMsg, setSaveMsg] = createSignal('');

  // Fetch user profile data
  async function fetchUserProfile() {
    setLoading(true);
    setError(null);

    apiClient.getProfile()
      .then((profileResult) => {
        setSettings({ displayName: profileResult.name });
        setDisplayName(profileResult.name);
      })
      .catch(() => {
        setError('Failed to load profile');
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // Save settings
  async function saveSettings() {
    setSaveLoading(true);
    setSaveMsg('');

    apiClient.updateProfile({
      name: displayName()
    })
      .then((result) => {
        setSettings({ displayName: result.name });
        setSaveMsg('Settings saved successfully!');
        setDisplayName(result.name);
      })
      .catch(() => {
        setSaveMsg('Failed to save settings');
      })
      .finally(() => {
        setSaveLoading(false);
      });
  }

  // Handle password changed
  function handlePasswordChanged() {
    setSaveMsg('Password changed successfully!');
    setTimeout(() => setSaveMsg(''), TOAST_DURATION_LONG);
  }

  // On mount, fetch user data
  onMount(() => {
    fetchUserProfile().catch(() => {
      // Error handled by component state
    });
  });

  return {
    loading,
    error,
    settings,
    displayName,
    setDisplayName,
    saveLoading,
    saveMsg,
    fetchUserProfile,
    saveSettings,
    handlePasswordChanged
  };
}
