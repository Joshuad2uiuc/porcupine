import type { Component } from 'solid-js';

import MainNavLinks from './MainNavLinks';
import SettingsNavLinks from './SettingsNavLinks';

interface SidebarNavLinksProps {
  onClose?: () => void;
}

const SidebarNavLinks: Component<SidebarNavLinksProps> = (props) => {
  return (
    <nav class="space-y-1">
      <MainNavLinks onClose={props.onClose} />
      <SettingsNavLinks onClose={props.onClose} />
    </nav>
  );
};

export default SidebarNavLinks;
