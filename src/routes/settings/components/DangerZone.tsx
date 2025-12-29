/* eslint-disable jsx-a11y/label-has-associated-control */
import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { forms, buttons, animations, utils, cards, status } from '../../../shared/styles/tailwind-patterns';

interface DangerZoneProps {
  isSaving: boolean;
  deleteMsg: string;
  onDelete: () => void;
}

const DangerZone: Component<DangerZoneProps> = (props) => {
  return (
    <>
      {/* Payment Info */}
      <div class={`flex flex-col gap-2 opacity-60 pt-8 mt-8 border-b ${cards.border}`}>
        <label for="payment" id="payment-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
          Payment Information
        </label>
        <input
          id="payment"
          name="payment"
          class={`${forms.inputBase} ${forms.inputDisabled}`}
          value="(Coming soon)"
          disabled
          aria-labelledby="payment-label"
        />
      </div>

      {/* Delete Account */}
      <div class="flex items-center justify-between pt-8 mt-8">
        <div>
          <span class={`font-semibold ${status.errorText}`}>Danger Zone</span>
          <div class={`${utils.textTertiary} text-sm`}>Delete your account and all data</div>
        </div>
        <button
          class={`${buttons.danger} px-4 py-2 rounded flex items-center gap-2 ${animations.colorTransition} ${props.isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={() => props.onDelete()}
          disabled={props.isSaving}
        >
          <Icon name="trash" size={18} /> Delete Account
        </button>
      </div>
      <Show when={props.deleteMsg}>
        <span class={`${status.errorText}`}>{props.deleteMsg}</span>
      </Show>
    </>
  );
};

export default DangerZone;
