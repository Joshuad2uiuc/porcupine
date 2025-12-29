import type { Component } from 'solid-js';

import { utils, animations } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

import HeaderAdminButton from './HeaderAdminButton';

interface HeaderActionsProps {
  onSearchToggle: () => void;
  onDarkModeToggle: () => void;
}

const HeaderActions: Component<HeaderActionsProps> = (props) => {
  return (
    <div class="flex items-center space-x-2">
      {/* Search button - always visible */}
      <button
        onClick={() => props.onSearchToggle()}
        class={`p-2 rounded-md ${utils.textTertiary} hover:${utils.textPrimary} focus:outline-none ${animations.colorTransition}`}
        aria-label="Search"
      >
        <Icon name="magnifying-glass" size={20} />
      </button>

      {/* Admin button - only show for admins/maintainers */}
      <HeaderAdminButton />

      <button
        onClick={() => props.onDarkModeToggle()}
        class={`p-2 rounded-md ${utils.textTertiary} hover:${utils.textPrimary} focus:outline-none ${animations.colorTransition}`}
        aria-label="Toggle dark mode"
      >
        <Icon name="moon" size={20} class={utils.lightModeOnly} invertInDarkMode={false} />
        <Icon name="sun" size={20} class={utils.darkModeOnly} invertInDarkMode={true} />
      </button>
    </div>
  );
};

export default HeaderActions;
