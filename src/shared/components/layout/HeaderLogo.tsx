import { Show } from 'solid-js';
import type { Component } from 'solid-js';

import { utils, animations } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

interface HeaderLogoProps {
  showMobileMenu?: boolean;
  onMenuToggle?: () => void;
  onLogoClick: () => void;
}

const HeaderLogo: Component<HeaderLogoProps> = (props) => {
  return (
    <div class="flex items-center">
      {/* Mobile menu button - only show on mobile layout */}
      <Show when={props.showMobileMenu}>
        <button
          onClick={() => props.onMenuToggle?.()}
          class={`p-2 rounded-md ${utils.textTertiary} hover:${utils.textPrimary} focus:outline-none ${animations.colorTransition} mr-2`}
          aria-label="Toggle menu"
        >
          <Icon name="list" size={20} />
        </button>
      </Show>

      {/* Logo */}
      <div
        class="flex items-center cursor-pointer"
        onClick={() => props.onLogoClick()}
        onKeyDown={(e) => e.key === 'Enter' && props.onLogoClick()}
        role="button"
        tabIndex={0}
      >
        <h1
          class={`font-sans text-xl font-semibold ${utils.textPrimary} ${animations.colorTransition}`}
        >
          Porcupine
        </h1>
      </div>
    </div>
  );
};

export default HeaderLogo;
