/* eslint-disable jsx-a11y/label-has-associated-control */
import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { forms, buttons, animations, utils, cards } from '../../../shared/styles/tailwind-patterns';

interface PasswordFormProps {
  isSaving: boolean;
  passwordMsg: string;
  onSubmit: (e: Event) => void;
}

const PasswordForm: Component<PasswordFormProps> = (props) => {
  return (
    <form onSubmit={(e) => props.onSubmit(e)} class={`flex flex-col gap-3 pt-8 mt-8 border-t border-b ${cards.border}`}>
      <h3 class={`font-semibold ${utils.textPrimary}`}>Change Password</h3>
      <div class="flex gap-2">
        <div class="flex-1">
          <label for="oldPassword" id="oldPassword-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
            Old Password
          </label>
          <input
            id="oldPassword"
            name="oldPassword"
            type="password"
            placeholder="Old Password"
            class={`${forms.inputBase}`}
            disabled={props.isSaving}
            aria-labelledby="oldPassword-label"
          />
        </div>
        <div class="flex-1">
          <label for="newPassword" id="newPassword-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
            New Password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            placeholder="New Password"
            class={`${forms.inputBase}`}
            disabled={props.isSaving}
            aria-labelledby="newPassword-label"
          />
        </div>
        <div class="flex-1">
          <label for="confirmPassword" id="confirmPassword-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Confirm New Password"
            class={`${forms.inputBase}`}
            disabled={props.isSaving}
            aria-labelledby="confirmPassword-label"
          />
        </div>
      </div>
      <button
        type="submit"
        class={`${buttons.primary} px-4 py-2 rounded flex items-center gap-2 mt-2 ${animations.colorTransition} ${props.isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={props.isSaving}
      >
        <Icon name="key" size={18} /> Change Password
      </button>
      <Show when={props.passwordMsg}>
        <span class={`${forms.successText}`}>{props.passwordMsg}</span>
      </Show>
    </form>
  );
};

export default PasswordForm;
