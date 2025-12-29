import { Show, lazy } from 'solid-js';
import type { Component, Accessor, Setter } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, cards, forms, buttons, animations, status, typography } from '../../../shared/styles/tailwind-patterns';

const PasswordChangeForm = lazy(() => import('../../../shared/components').then(m => ({ default: m.PasswordChangeForm })));

interface AccountTabProps {
  displayName: Accessor<string>;
  setDisplayName: Setter<string>;
  saveMsg: Accessor<string>;
  deleteMsg: Accessor<string>;
  settings: Accessor<{ displayName: string }>;
  onPasswordChanged: () => void;
  onDelete: () => void;
}

const AccountTab: Component<AccountTabProps> = (props) => {
  return (
    <div class="flex flex-col gap-10">
      {/* Display Name */}
      <div class="flex flex-col gap-2">
        <span class={`block font-semibold mb-1 ${utils.textPrimary}`}>Display Name</span>
        <input
          class={`${forms.inputBase} ${forms.inputFocus}`}
          value={props.displayName()}
          onInput={e => props.setDisplayName(e.currentTarget.value)}
          placeholder={props.settings().displayName || 'Enter your display name'}
          aria-label="Display Name"
        />
      </div>

      {/* Save Message */}
      <Show when={props.saveMsg()}>
        <div class={`px-4 py-3 rounded-md border ${
          props.saveMsg().includes('successfully') ? status.success : status.error
        }`}>
          {props.saveMsg()}
        </div>
      </Show>

      {/* Password Change */}
      <div class={`pt-2 pb-2 border-t border-b ${cards.border}`}>
        <PasswordChangeForm
          onPasswordChanged={props.onPasswordChanged}
          class="space-y-4"
        />
      </div>

      {/* Delete Account */}
      <div class="flex items-center justify-between pt-4">
        <div>
          <span class={'font-semibold text-semantic-error-600'}>Danger Zone</span>
          <div class={typography.smallText}>Delete your account and all local data</div>
        </div>
        <button class={`${buttons.danger} px-4 py-2 rounded flex items-center gap-2 ${animations.colorTransition}`} onClick={() => props.onDelete()}>
          <Icon name="trash" size={18} /> Delete Account
        </button>
      </div>
      {props.deleteMsg() && <span class="text-semantic-error-600">{props.deleteMsg()}</span>}
    </div>
  );
};

export default AccountTab;
