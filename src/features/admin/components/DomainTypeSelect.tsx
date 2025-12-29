import { For } from 'solid-js';

import { cards, utils } from '../../../shared/styles/tailwind-patterns';
import { DOMAIN_TYPE_OPTIONS, type DomainType } from '../../../shared/validation/schemas/domain.schemas';

interface DomainTypeSelectProps {
  value: DomainType;
  onChange: (value: DomainType) => void;
  disabled?: boolean;
  class?: string;
}

export function DomainTypeSelect(props: DomainTypeSelectProps) {
  return (
    <select
      value={props.value}
      onChange={(e) => props.onChange(e.currentTarget.value as DomainType)}
      disabled={props.disabled}
      class={`${props.class ?? ''} px-3 py-2 border rounded-md ${cards.background} ${cards.border} ${utils.textPrimary} disabled:opacity-50`}
    >
      <For each={DOMAIN_TYPE_OPTIONS}>
        {(option) => (
          <option value={option.value}>{option.label}</option>
        )}
      </For>
    </select>
  );
}

