import type { Component } from 'solid-js';

import { forms, animations, utils } from '../../styles/tailwind-patterns';

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onInput: (value: string) => void;
  placeholder: string;
  showPassword: boolean;
  ariaDescribedBy?: string;
}

const PasswordField: Component<PasswordFieldProps> = (props) => {
  return (
    <div class="space-y-2">
      { }
      <label for={props.id} class={`block text-sm font-medium ${utils.textSecondary}`}>
        {props.label}
      </label>
      {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
      <input
        id={props.id}
        type={props.showPassword ? 'text' : 'password'}
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        placeholder={props.placeholder}
        class={`${forms.inputBase} ${forms.inputFocus} ${animations.colorTransition}`}
        required
        aria-describedby={props.ariaDescribedBy}
      />
    </div>
  );
};

export default PasswordField;
