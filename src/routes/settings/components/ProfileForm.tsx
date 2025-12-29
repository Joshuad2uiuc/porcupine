/* eslint-disable jsx-a11y/label-has-associated-control */
import type { User } from '@prisma/client';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { forms, buttons, animations, utils } from '../../../shared/styles/tailwind-patterns';

interface ProfileFormProps {
  user: User | null;
  isSaving: boolean;
  onSubmit: (e: Event) => void;
}

const ProfileForm: Component<ProfileFormProps> = (props) => {
  return (
    <form onSubmit={(e) => props.onSubmit(e)} class="flex flex-col gap-10">
      {/* Display Name */}
      <div class="flex flex-col gap-2">
        <label for="name" id="name-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
          Display Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          class={`${forms.inputBase} ${forms.inputFocus}`}
          value={props.user?.name ?? ''}
          disabled={props.isSaving}
          required
          aria-labelledby="name-label"
        />
      </div>

      {/* Handle */}
      <div class="flex flex-col gap-2">
        <label for="handle" id="handle-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
          Handle
        </label>
        <input
          id="handle"
          name="handle"
          type="text"
          class={`${forms.inputBase} ${forms.inputFocus}`}
          value={props.user?.handle ?? ''}
          disabled={props.isSaving}
          required
          aria-labelledby="handle-label"
        />
      </div>

      {/* Email */}
      <div class="flex flex-col gap-2">
        <label for="email" id="email-label" class={`block font-semibold mb-1 ${utils.textPrimary}`}>
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          class={`${forms.inputBase} ${forms.inputFocus}`}
          value={props.user?.email ?? ''}
          disabled={props.isSaving}
          required
          aria-labelledby="email-label"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        class={`${buttons.primary} px-4 py-2 rounded flex items-center gap-2 ${animations.colorTransition} ${props.isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={props.isSaving}
      >
        <Icon name="floppy-disk" size={18} />
        {props.isSaving ? 'Saving...' : 'Save Settings'}
      </button>
    </form>
  );
};

export default ProfileForm;
