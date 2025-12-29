// External libraries
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

import { animations, status, utils, cards, typography } from '../styles/tailwind-patterns';

// Type imports

export type BadgeVariant = 'default' | 'success' | 'info' | 'warning' | 'danger';
export type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: JSX.Element;
  class?: string;
}

export default function Badge(props: BadgeProps) {
  const [local] = splitProps(props, ['variant', 'size', 'children', 'class']);

  const variant = () => local.variant ?? 'default';
  const size = () => local.size ?? 'md';

  // Base styles
  const baseStyles = `inline-flex items-center justify-center font-medium rounded-full whitespace-nowrap ${animations.colorTransition}`;

  // Size styles
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: `px-2.5 py-0.5 ${typography.smallText}`
  };

  // Variant styles
  const variantStyles = {
    default: `${cards.background} ${utils.textSecondary}`,
    success: status.success,
    info: status.info,
    warning: status.warning,
    danger: status.error
  };

  // Generate final class names
  const className = () => `${baseStyles} ${sizeStyles[size()]} ${variantStyles[variant()]} ${local.class ?? ''}`;

  return (
    <span class={className()}>
      {local.children}
    </span>
  );
}