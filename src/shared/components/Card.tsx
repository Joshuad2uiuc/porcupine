// External libraries
import { splitProps } from 'solid-js';
import type { JSX } from 'solid-js';

import { cards } from '../styles/tailwind-patterns';

// Type imports

interface CardProps {
  children: JSX.Element;
  class?: string;
  hoverable?: boolean;
  padded?: boolean;
  separated?: boolean;
}

export default function Card(props: CardProps) {
  const [local, others] = splitProps(props, ['children', 'class', 'hoverable', 'padded', 'separated']);

  // Use extracted card patterns
  const baseStyles = () => local.hoverable ? cards.interactive : cards.base;

  // Additional contextual styling
  const paddingStyles = () => local.padded !== false ?
    'p-4' :
    '';

  // Generate final class names
  const className = () => `${baseStyles()} ${paddingStyles()} ${local.class ?? ''}`;

  return (
    <div class={className()} {...others}>
      {local.children}
    </div>
  );
}

export function CardHeader(props: { children: JSX.Element, class?: string }) {
  const [local, others] = splitProps(props, ['children', 'class']);

  return (
    <div class={`${cards.header} ${local.class ?? ''}`} {...others}>
      {local.children}
    </div>
  );
}

export function CardContent(props: { children: JSX.Element, class?: string }) {
  const [local, others] = splitProps(props, ['children', 'class']);

  return (
    <div class={`${cards.content} ${local.class ?? ''}`} {...others}>
      {local.children}
    </div>
  );
}

export function CardFooter(props: { children: JSX.Element, class?: string }) {
  const [local, others] = splitProps(props, ['children', 'class']);

  return (
    <div class={`${cards.footer} ${local.class ?? ''}`} {...others}>
      {local.children}
    </div>
  );
}