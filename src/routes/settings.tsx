import { createSignal, Show } from 'solid-js';

import { LibibImporter } from '../features/import';
import { Icon } from '../shared/components';
import { shadows, utils, cards, status, typography, animations } from '../shared/styles/tailwind-patterns';

import AccountTab from './settings/components/AccountTab';
import SettingsTabNavigation, { type SettingsTab } from './settings/components/SettingsTabNavigation';
import { useProfileSettings } from './settings/hooks/useProfileSettings';

function SettingsContent() {
  const [activeTab, setActiveTab] = createSignal<SettingsTab>('account');
  const [deleteMsg, setDeleteMsg] = createSignal('');

  // Use custom hook for profile settings
  const profile = useProfileSettings();

  const handleDelete = () => {
    setDeleteMsg('Your account has been deleted (simulated).');
  };

  return (
    <div class={`${cards.background} rounded-lg mb-8 p-6 w-full max-w-content mx-auto ${shadows.sm}`}>
      {/* Loading state */}
      <Show when={profile.loading()}>
        <div class="flex justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500" />
        </div>
      </Show>

      {/* Error state */}
      <Show when={profile.error()}>
        <div class={`${status.error} border px-4 py-3 rounded mb-6`}>
          <p>{profile.error()}</p>
          <button
            onClick={() => {
              profile.fetchUserProfile().catch(() => {
                // Error handled by component state
              });
            }}
            class={`mt-2 px-3 py-1 bg-semantic-error-600 text-white rounded-md ${typography.smallText}`}
          >
            Retry
          </button>
        </div>
      </Show>

      {/* Settings header and tabs */}
      <Show when={!profile.loading() && !profile.error()}>
        <div>
          <div class="flex justify-between items-center mb-6">
            <div>
              <h1 class={typography.pageTitle}>Settings</h1>
              <div class={typography.smallText}>Manage your account and preferences</div>
            </div>
            <Show when={activeTab() === 'account'}>
              <button
                aria-label="Save Settings"
                class={
                  `w-10 h-10 flex items-center justify-center rounded-full ${cards.background} ` +
                  `${utils.textSecondary} hover:bg-gray-100 dark:hover:bg-gray-800 ` +
                  `disabled:opacity-50 disabled:cursor-not-allowed ${animations.colorTransition}`
                }
                title="Save Settings"
                onClick={() => {
                  profile.saveSettings().catch(() => {
                    // Error handled by component state
                  });
                }}
                disabled={profile.saveLoading()}
              >
                <Show when={profile.saveLoading()} fallback={<Icon name="floppy-disk" size={20} />}>
                  <div class="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary-500" />
                </Show>
              </button>
            </Show>
          </div>

          <SettingsTabNavigation activeTab={activeTab()} onTabChange={setActiveTab} />

          <div class="mt-6">
            <Show when={activeTab() === 'account'}>
              <AccountTab
                displayName={profile.displayName}
                setDisplayName={profile.setDisplayName}
                saveMsg={profile.saveMsg}
                deleteMsg={deleteMsg}
                settings={() => ({ displayName: profile.settings().displayName })}
                onPasswordChanged={profile.handlePasswordChanged}
                onDelete={handleDelete}
              />
            </Show>
            <Show when={activeTab() === 'import'}>
              <LibibImporter />
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}

export default function Settings() {
  return <SettingsContent />;
}
