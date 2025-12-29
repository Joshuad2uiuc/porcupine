import type { User } from '@prisma/client';
import { createSignal, onMount, Show } from 'solid-js';

import { apiClient } from '../../api/client';
import { LibibImporter } from '../../features/import';
import { shadows, utils, cards } from '../../shared/styles/tailwind-patterns';
import { handleApiCall } from '../../shared/utils/errorHandling';
import type { UpdateUserInput } from '../../shared/validation/schemas';

import DangerZone from './components/DangerZone';
import PasswordForm from './components/PasswordForm';
import ProfileForm from './components/ProfileForm';

// Settings page content that requires authentication
function SettingsContent() {
  const [user, setUser] = createSignal<User | null>(null);
  const [isLoading, setIsLoading] = createSignal(true);
  const [isSaving, setIsSaving] = createSignal(false);
  const [passwordMsg, setPasswordMsg] = createSignal('');
  const [deleteMsg, setDeleteMsg] = createSignal('');

  // On mount, load user data from API
  onMount(() => {
    const loadUser = async() => {
      const currentUserData = await handleApiCall(
        () => apiClient.getCurrentUser(),
        'Settings.loadUser'
      );
      setUser(currentUserData);
      setIsLoading(false);
    };
    loadUser().catch(() => {
      // Error handled by component state
    });
  });

  const handleProfileSubmit = (e: Event) => {
    e.preventDefault();
    if (!user()) { return; }

    const submitProfile = async() => {
      setIsSaving(true);

      const form = e.currentTarget as HTMLFormElement;
      const formData = new FormData(form);

      const updateData: UpdateUserInput = {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        handle: formData.get('handle') as string
      };

      const updatedUser = await handleApiCall(
        () => apiClient.updateProfile(updateData),
        'Settings.updateProfile'
      );
      setUser(updatedUser);
      setIsSaving(false);
    };
    submitProfile().catch(() => {
      setIsSaving(false);
    });
  };

  const handlePasswordSubmit = (e: Event) => {
    e.preventDefault();
    setPasswordMsg('Password change feature coming soon.');
  };

  const handleDelete = () => {
    setDeleteMsg('Account deletion feature coming soon.');
  };

  return (
    <>
      <Show when={!isLoading()} fallback={
        <div class={`${cards.background} rounded-lg mb-8 p-6 w-full max-w-xl mx-auto ${shadows.sm}`}>
          <div class="flex items-center justify-center py-8">
            <div class={`${utils.textSecondary}`}>Loading settings...</div>
          </div>
        </div>
      }>
        <div class={`${cards.background} rounded-lg mb-8 p-6 w-full max-w-xl mx-auto ${shadows.sm}`}>
          <div class="flex justify-between items-center mb-6">
            <div>
              <h1 class={`text-2xl font-bold ${utils.textPrimary}`}>Account Settings</h1>
              <div class={`${utils.textTertiary} text-sm`}>Manage your account information</div>
            </div>
          </div>

          <ProfileForm user={user()} isSaving={isSaving()} onSubmit={handleProfileSubmit} />
          <PasswordForm isSaving={isSaving()} passwordMsg={passwordMsg()} onSubmit={handlePasswordSubmit} />
        </div>

        {/* Import Section */}
        <div class={`${cards.background} rounded-lg mb-8 p-6 w-full max-w-xl mx-auto ${shadows.sm}`}>
          <div class="mb-6">
            <h2 class={`text-xl font-bold ${utils.textPrimary}`}>Import Library</h2>
            <p class={`${utils.textTertiary} text-sm mt-1`}>
              Import your book collection from external services
            </p>
          </div>
          <LibibImporter />
        </div>

        {/* Danger Zone */}
        <div class={`${cards.background} rounded-lg mb-8 p-6 w-full max-w-xl mx-auto ${shadows.sm}`}>
          <DangerZone isSaving={isSaving()} deleteMsg={deleteMsg()} onDelete={handleDelete} />
        </div>
      </Show>
    </>
  );
}

// Export the settings page - auth protection handled at root level
export default function Settings() {
  return <SettingsContent />;
}
