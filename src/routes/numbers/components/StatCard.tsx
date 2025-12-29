import type { Component } from 'solid-js';

import { cards, animations, utils, typography, shadows } from '../../../shared/styles/tailwind-patterns';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  color?: string;
}

export const StatCard: Component<StatCardProps> = (props) => (
  <div class={`${cards.base} ${animations.allTransition} hover:${shadows.md}`}>
    <div class={cards.content}>
      <div class={`text-2xl font-bold ${props.color ?? utils.textPrimary}`}>
        {typeof props.value === 'number' ? props.value.toLocaleString() : props.value}
      </div>
      <div class={typography.cardTitle}>
        {props.title}
      </div>
      {props.subtitle && (
        <div class={typography.smallText}>
          {props.subtitle}
        </div>
      )}
    </div>
  </div>
);
