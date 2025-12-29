import { A, useNavigate } from '@solidjs/router';
import { createEffect } from 'solid-js';
import type { Component } from 'solid-js';

import { logout } from '../../auth';
import { navigation } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

interface SettingsNavLinksProps {
  onClose?: () => void;
}

const SettingsNavLinks: Component<SettingsNavLinksProps> = (props) => {
  const navigate = useNavigate();

  const handleNavClick = () => {
    props.onClose?.();
  };

  createEffect(() => {
    const onClose = props.onClose;
    const handleAuthLogout = () => {
      onClose?.();
      navigate('/landing', { replace: true });
    };

    window.addEventListener('auth:logout', handleAuthLogout);

    return () => {
      window.removeEventListener('auth:logout', handleAuthLogout);
    };
  });

  const handleLogout = () => {
    logout().catch(() => {
      // Error handling removed for production
    });
  };

  return (
    <div class={`pt-4 mt-4 border-t ${navigation.border}`}>
      <A
        href="/profile"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="user" size={20} />
        <span>Profile</span>
      </A>

      <A
        href="/settings"
        onClick={handleNavClick}
        class={`${navigation.item} ${navigation.inactiveItem}`}
        activeClass={navigation.activeItem}
      >
        <Icon name="gear" size={20} />
        <span>Settings</span>
      </A>

      <button
        onClick={handleLogout}
        class={`w-full ${navigation.item} ${navigation.inactiveItem}`}
      >
        <Icon name="sign-out" size={20} />
        <span>Log out</span>
      </button>
    </div>
  );
};

export default SettingsNavLinks;
