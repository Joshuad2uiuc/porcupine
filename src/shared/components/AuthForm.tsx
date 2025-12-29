import type { JSX } from 'solid-js';
import { For, Show } from 'solid-js';

import { utils, forms, buttons, animations } from '../styles/tailwind-patterns';

import HydrationSafeInput from './HydrationSafeInput';

export interface AuthField {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
  placeholder?: string;
  value: string;
  onInput: (value: string) => void;
  required?: boolean;
  error?: string;
  helpText?: string;
}

interface AuthFormProps {
  title: string;
  subtitle?: string;
  switchText?: string;
  switchLink?: string;
  switchButtonLabel?: string;
  onSwitch?: () => void;
  error?: string;
  fields: AuthField[];
  onSubmit: JSX.EventHandlerUnion<HTMLFormElement, Event>;
  submitLabel: string;
  extraContent?: JSX.Element;
  loading?: boolean;
}

export default function AuthForm(props: AuthFormProps) {
  return (
    <>
      <h2 class={`text-center text-3xl font-extrabold ${utils.textPrimary}`}>
        {props.title}
      </h2>
      {props.subtitle && (
        <p class={`mt-2 text-center text-sm ${utils.textSecondary}`}>
          {props.subtitle}
        </p>
      )}
      <Show when={props.switchText && (props.switchLink ?? props.onSwitch) && props.switchButtonLabel}>
        <p class={`mt-2 text-center text-sm ${utils.textSecondary}`}>
          {props.switchText}{' '}
          <Show
            when={props.onSwitch}
            fallback={
              <a
                href={props.switchLink}
                class={`font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 focus:outline-none ${animations.colorTransition}`}
              >
                {props.switchButtonLabel}
              </a>
            }
          >
            <button
              type="button"
              onClick={() => props.onSwitch?.()}
              class={`font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 focus:outline-none ${animations.colorTransition}`}
            >
              {props.switchButtonLabel}
            </button>
          </Show>
        </p>
      </Show>
      <div class="mt-8">
        <Show when={props.error}>
          <div class={`mb-4 rounded-md ${forms.errorBg} p-4`}>
            <div class="flex">
              <div class="ml-3">
                <p class={`text-sm font-medium ${forms.errorText}`}>{props.error}</p>
              </div>
            </div>
          </div>
        </Show>
        <form class="space-y-6" onSubmit={(e) => {
          if (typeof props.onSubmit === 'function') {
            props.onSubmit(e);
          }
        }}>
          <For each={props.fields}>{(field) => (
            <div>
              <label for={field.id} class={`block text-sm font-medium ${utils.textSecondary}`}>
                {field.label}
                {field.required && <span class="text-semantic-error-500 ml-1">*</span>}
              </label>
              <div class="mt-1">
                <HydrationSafeInput
                  id={field.id}
                  name={field.id}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={field.value}
                  onInput={field.onInput}
                  class={`${forms.inputBase} ${animations.allTransition} ${
                    field.error ?
                      forms.inputError :
                      forms.inputFocus
                  }`}
                />
              </div>
              <Show when={field.error}>
                <p class={`mt-1 text-sm ${forms.errorText}`}>{field.error}</p>
              </Show>
              <Show when={field.helpText && !field.error}>
                <p class={`mt-1 text-sm ${utils.textTertiary}`}>{field.helpText}</p>
              </Show>
            </div>
          )}</For>
          {props.extraContent}
          <div>
            <button
              type="submit"
              disabled={props.loading}
              class={`w-full ${buttons.primary} ${animations.allTransition} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {props.loading ? 'Loading...' : props.submitLabel}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
