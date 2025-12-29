// External libraries
import { splitProps, For } from 'solid-js';

import { forms, animations, utils, cards } from '../styles/tailwind-patterns';

// Type imports

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  class?: string;
  id?: string;
  name?: string;
  ariaLabel?: string;
}

export default function Select(props: SelectProps) {
  const [local] = splitProps(
    props,
    ['options', 'value', 'onChange', 'placeholder', 'label', 'error', 'disabled', 'required', 'class', 'id', 'name', 'ariaLabel']
  );


  return (
    <div class={`relative ${local.class ?? ''}`}>
      {local.label && (
        <label
          for={local.id}
          class={forms.inputLabel}
        >
          {local.label}
          {local.required && <span class="text-semantic-error-500 ml-1">*</span>}
        </label>
      )}

      <div class="relative">
        <select
          id={local.id}
          name={local.name}
          value={local.value}
          onChange={(e) => local.onChange?.(e.currentTarget.value)}
          disabled={local.disabled}
          required={local.required}
          aria-label={local.ariaLabel ?? local.label}
          aria-invalid={!!local.error}
          class={`${forms.select} pr-10 ${
            animations.colorTransition
          } ${
            forms.inputFocus
          } ${
            local.disabled ? forms.inputDisabled : ''
          } ${
            local.error ?
              forms.inputError :
              `${cards.background} ${utils.textPrimary} ${cards.border}`
          }`}
        >
          {local.placeholder && (
            <option value="" disabled selected={!local.value}>
              {local.placeholder}
            </option>
          )}

          <For each={local.options}>
            {option => (
              <option value={option.value} selected={option.value === local.value}>
                {option.label}
              </option>
            )}
          </For>
        </select>

        <div class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <img src="/icons/caret-down.svg" alt="Dropdown" class={`h-4 w-4 ${utils.textTertiary}`} />
        </div>
      </div>

      {local.error && (
        <p class={forms.inputErrorMessage}>{local.error}</p>
      )}
    </div>
  );
}
