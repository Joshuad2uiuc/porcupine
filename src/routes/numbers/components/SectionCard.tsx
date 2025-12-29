import type { Component, JSX } from 'solid-js';

import { cards, animations, typography } from '../../../shared/styles/tailwind-patterns';

interface SectionCardProps {
  title: string;
  children: JSX.Element;
}

export const SectionCard: Component<SectionCardProps> = (props) => (
  <div class={`${cards.base} ${animations.allTransition}`}>
    <div class={cards.header}>
      <h3 class={typography.cardTitle}>{props.title}</h3>
    </div>
    <div class={cards.content}>
      {props.children}
    </div>
  </div>
);
