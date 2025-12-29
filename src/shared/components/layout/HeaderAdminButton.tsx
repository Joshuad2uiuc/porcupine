import { useNavigate } from '@solidjs/router';
import { createSignal, Show, onMount, createMemo } from 'solid-js';
import type { Component } from 'solid-js';

import { utils, animations } from '../../styles/tailwind-patterns';
import Icon from '../Icon';

const HeaderAdminButton: Component = () => {
  const navigate = useNavigate();

  const [user, setUser] = createSignal<{ role?: string } | null>(null);
  const [isReady, setIsReady] = createSignal(false);
  let hasCalledAPI = false;

  onMount(() => {
    (async() => {
      if (hasCalledAPI) {
        return;
      }

      hasCalledAPI = true;

      const response = await fetch('/api/auth/current', {
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }

      setIsReady(true);
    })().catch(() => {
      // Error handled silently
    });
  });

  const isAdmin = createMemo(() => {
    const u = user();
    return u?.role === 'ADMIN' || u?.role === 'MAINTAINER';
  });

  const shouldShow = createMemo(() => {
    const ready = isReady();
    const u = user();
    const adminStatus = isAdmin();
    return ready && u && adminStatus;
  });

  return (
    <Show when={shouldShow()}>
      <button
        onClick={() => {
          navigate('/admin');
        }}
        class={`p-2 rounded-md ${utils.textTertiary} hover:${utils.textPrimary} focus:outline-none ${animations.colorTransition}`}
        aria-label="Admin Dashboard"
        title={`Admin Dashboard (Role: ${user()?.role ?? 'Unknown'})`}
      >
        <Icon name="gear" size={20} />
      </button>
    </Show>
  );
};

export default HeaderAdminButton;
