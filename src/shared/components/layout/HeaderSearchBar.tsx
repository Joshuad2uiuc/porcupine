import type { Component } from 'solid-js';

import { forms, animations, utils } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

interface HeaderSearchBarProps {
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onSearchSubmit: (e: Event) => void;
  onClose: () => void;
  onBlur?: () => void;
}

const HeaderSearchBar: Component<HeaderSearchBarProps> = (props) => {
  return (
    <form onSubmit={(e) => props.onSearchSubmit(e)} class="w-full relative">
      <div class="relative">
        <div class="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <Icon name="magnifying-glass" size={16} class={utils.textTertiary} />
        </div>
        <input
          type="text"
          value={props.searchQuery}
          onInput={(e) => props.onSearchQueryChange(e.currentTarget.value)}
          onBlur={() => props.onBlur?.()}
          placeholder="Search..."
          class={`w-full pl-10 pr-10 py-2 border rounded-lg ${forms.inputBase} ${forms.inputFocus} ${animations.colorTransition}`}
          autofocus
          aria-label="Search input"
        />
        <button
          type="button"
          onClick={() => props.onClose()}
          class={`absolute right-3 top-1/2 transform -translate-y-1/2 ${utils.textTertiary} hover:${utils.textSecondary}`}
          aria-label="Close search"
          title="Close search"
        >
          <Icon name="x" size={16} />
        </button>
      </div>
    </form>
  );
};

export default HeaderSearchBar;
