import type { Component } from 'solid-js';

import { utils, animations, typography } from '../../styles/tailwind-patterns';
import { PASSWORD_STRENGTH_MAX_SCORE } from '../../utils/passwordValidation';

interface PasswordStrengthIndicatorProps {
  strength: {
    score: number;
    label: string;
    color: string;
  };
}

const getStrengthColor = (color: string) => {
  switch (color) {
    case 'red': return 'text-semantic-error-500';
    case 'yellow': return 'text-semantic-warning-500';
    default: return 'text-semantic-success-500';
  }
};

const getStrengthBgColor = (color: string) => {
  switch (color) {
    case 'red': return 'bg-semantic-error-500';
    case 'yellow': return 'bg-semantic-warning-500';
    default: return 'bg-semantic-success-500';
  }
};

const PasswordStrengthIndicator: Component<PasswordStrengthIndicatorProps> = (props) => {
  return (
    <div class="mt-2">
      <div class={`flex items-center gap-2 ${typography.smallText}`}>
        <span class={utils.textTertiary}>Strength:</span>
        <span class={`font-medium ${getStrengthColor(props.strength.color)}`}>
          {props.strength.label}
        </span>
      </div>
      <div class="w-full ${utils.pressedBackground} rounded-full h-2 mt-1">
        <div
          class={`h-2 rounded-full ${animations.slowTransition} ${getStrengthBgColor(props.strength.color)}`}
          style={{ width: `${(props.strength.score / PASSWORD_STRENGTH_MAX_SCORE) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default PasswordStrengthIndicator;
