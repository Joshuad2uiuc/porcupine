// External libraries
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

import { forms, animations, utils, cards } from '../styles/tailwind-patterns';

import Icon from './Icon';

// Type imports

interface InputProps extends JSX.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: string;
  rightIcon?: string;
  onLeftIconClick?: () => void;
  onRightIconClick?: () => void;
  fullWidth?: boolean;
}

// Helper component for icon button
function IconButton(props: {
  icon: string;
  position: 'left' | 'right';
  onClick?: () => void;
}) {
  const positionClasses = () => props.position === 'left' ?
    'absolute inset-y-0 left-0 flex items-center pl-3' :
    'absolute inset-y-0 right-0 flex items-center pr-3';

  return (
    <button
      type="button"
      class={`${positionClasses()} ${props.onClick ? 'cursor-pointer' : 'pointer-events-none'}`}
      onClick={() => props.onClick?.()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && props.onClick) {
          e.preventDefault();
          props.onClick();
        }
      }}
      tabIndex={props.onClick ? 0 : -1}
      {...(props.onClick && { 'aria-label': `${props.position} icon button` })}
      disabled={!props.onClick}
    >
      <Icon name={props.icon} size={16} class={utils.textTertiary} />
    </button>
  );
}

export default function Input(props: InputProps) {
  const [local, others] = splitProps(
    props,
    ['label', 'helperText', 'error', 'leftIcon', 'rightIcon', 'onLeftIconClick', 'onRightIconClick', 'fullWidth', 'class', 'id']
  );

  const hasLeftIcon = () => !!local.leftIcon;
  const hasRightIcon = () => !!local.rightIcon;

  const inputClasses = () => {
    const baseClasses = `
      h-10 rounded-lg border ${animations.colorTransition}
      ${forms.inputFocus}
      ${props.disabled ? forms.inputDisabled : ''}
    `;

    const widthClass = local.fullWidth ? 'w-full' : '';

    const paddingClasses = `
      py-2
      ${hasLeftIcon() ? 'pl-10' : 'pl-3'} 
      ${hasRightIcon() ? 'pr-10' : 'pr-3'}
    `;

    const colorClasses = local.error ?
      forms.inputError :
      `${cards.background} ${utils.textPrimary} ${cards.border} ${utils.textTertiary}`;

    return `${baseClasses} ${paddingClasses} ${colorClasses} ${widthClass} ${local.class ?? ''}`;
  };

  return (
    <div class={local.fullWidth ? 'w-full' : 'max-w-sm'}>
      {local.label && (
        <label
          for={local.id}
          class={forms.inputLabel}
        >
          {local.label}
          {props.required && <span class="text-semantic-error-500 ml-1">*</span>}
        </label>
      )}

      <div class="relative">
        {hasLeftIcon() && (
          <IconButton
            icon={local.leftIcon ?? ''}
            position="left"
            onClick={local.onLeftIconClick}
          />
        )}

        <input
          class={inputClasses()}
          id={local.id}
          aria-invalid={!!local.error}
          {...(() => {
            if (local.error) {
              return { 'aria-describedby': `${local.id}-error` };
            }
            if (local.helperText) {
              return { 'aria-describedby': `${local.id}-description` };
            }
            return {};
          })()}
          {...others}
        />

        {hasRightIcon() && (
          <IconButton
            icon={local.rightIcon ?? ''}
            position="right"
            onClick={local.onRightIconClick}
          />
        )}
      </div>

      {local.error && (
        <p class={forms.inputErrorMessage} id={`${local.id}-error`}>
          {local.error}
        </p>
      )}
      {!local.error && local.helperText && (
        <p class={forms.inputHelper} id={`${local.id}-description`}>
          {local.helperText}
        </p>
      )}
    </div>
  );
}