// External libraries
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

import { buttons, utils, animations, typography } from '../styles/tailwind-patterns';

import Icon from './Icon';

// Helper function to get icon size
const ICON_SIZE_SM = 16;
const ICON_SIZE_MD = 20;
const ICON_SIZE_LG = 24;
const ICON_SIZE_SM_WITH_TEXT = 14;
const ICON_SIZE_MD_WITH_TEXT = 16;
const ICON_SIZE_LG_WITH_TEXT = 20;

function getIconSize(size: string, position: 'left' | 'right' | 'iconOnly'): number {
  if (position === 'iconOnly') {
    if (size === 'sm') {
      return ICON_SIZE_SM;
    }
    if (size === 'md') {
      return ICON_SIZE_MD;
    }
    return ICON_SIZE_LG;
  }
  if (size === 'sm') {
    return ICON_SIZE_SM_WITH_TEXT;
  }
  if (size === 'md') {
    return ICON_SIZE_MD_WITH_TEXT;
  }
  return ICON_SIZE_LG_WITH_TEXT;
}

// Type imports

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'icon' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children?: JSX.Element;
}

export default function Button(props: ButtonProps) {
  const [local, others] = splitProps(
    props,
    ['variant', 'size', 'icon', 'iconPosition', 'fullWidth', 'children', 'class']
  );

  const variant = () => local.variant ?? 'primary';
  const size = () => local.size ?? 'md';
  const iconPosition = () => local.iconPosition ?? 'left';

  // Use the enhanced button patterns
  const baseStyles = buttons.base;

  // Size styles (keeping original size patterns)
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: `px-4 py-2 h-10 ${typography.smallText} rounded-lg`,
    lg: 'px-5 py-2.5 h-12 text-base rounded-lg'
  };

  // Enhanced variant styles
  const variantStyles = {
    primary: buttons.primary,
    secondary: buttons.secondary,
    text: `bg-transparent ${utils.hoverBackground} ${utils.textSecondary} ${animations.colorTransition}`,
    icon: `bg-transparent ${utils.hoverBackground} ${utils.textSecondary} rounded-full p-2 ${animations.colorTransition}`,
    outline: buttons.outline,
    ghost: buttons.ghost,
    danger: buttons.danger
  };

  // Full width style
  const fullWidthStyle = () => local.fullWidth ? 'w-full' : '';

  // Special styling for icon-only buttons
  const hasTextContent = () => local.children !== null;
  const iconOnly = () => local.icon && !hasTextContent();

  // Generate final class names
  const className = () => `${baseStyles} ${sizeStyles[size()]} ${variantStyles[variant()]} ${fullWidthStyle()} ${local.class ?? ''}`;

  return (
    <button class={className()} {...others}>
      {local.icon && iconPosition() === 'left' && !iconOnly() && (
        <Icon name={local.icon} size={getIconSize(size(), 'left')} class="mr-2" />
      )}

      {iconOnly() && local.icon ? (
        <Icon name={local.icon} size={getIconSize(size(), 'iconOnly')} />
      ) : (
        local.children
      )}

      {local.icon && iconPosition() === 'right' && !iconOnly() && (
        <Icon name={local.icon} size={getIconSize(size(), 'right')} class="ml-2" />
      )}
    </button>
  );
}