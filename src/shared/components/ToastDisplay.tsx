/**
 * Toast notification display component
 */

import type { JSX } from 'solid-js';
import { Show } from 'solid-js';

import { shadows } from '../styles/tailwind-patterns';

interface ToastData {
  message: string;
  type: 'success' | 'error' | 'warning';
}

interface ToastDisplayProps {
  toast: ToastData | null;
}

export function ToastDisplay(props: ToastDisplayProps): JSX.Element {
  return (
    <Show when={props.toast}>
      {(t) => {
        const toastType = t().type;
        let bgColorClass = 'bg-red-600 text-white';
        if (toastType === 'success') {
          bgColorClass = 'bg-green-600 text-white';
        } else if (toastType === 'warning') {
          bgColorClass = 'bg-yellow-600 text-white';
        }
        return (
          <div class={`fixed top-6 right-6 z-50 px-4 py-2 rounded-md ${shadows.lg} ${bgColorClass}`}>
            {t().message}
          </div>
        );
      }}
    </Show>
  );
}
