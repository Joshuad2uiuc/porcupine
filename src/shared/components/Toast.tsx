import type { JSX } from 'solid-js';
import { createSignal, onCleanup, Show, createEffect } from 'solid-js';

import { shadows } from '../styles/tailwind-patterns';

import { TOAST_DURATION_NORMAL, TOAST_DURATION_DEFAULT } from '~/shared/constants/ui';

interface ToastProps {
  message: string;
  duration?: number; // in milliseconds
  position?: 'top-right' | 'top-center' | 'top-left' | 'bottom-right' | 'bottom-center' | 'bottom-left';
  type?: 'success' | 'error' | 'info' | 'warning';
}

export default function Toast(props: ToastProps): JSX.Element {
  const [isVisible, setIsVisible] = createSignal(true);

  // Set timer to hide the toast
  let timer: ReturnType<typeof setTimeout>;

  createEffect(() => {
    timer = setTimeout(() => {
      setIsVisible(false);
    }, props.duration ?? TOAST_DURATION_NORMAL);
  });

  // Clean up the timer when component unmounts
  onCleanup(() => {
    clearTimeout(timer);
  });

  // Determine position class
  const positionClass = () => {
    switch(props.position) {
      case 'top-left': return 'top-6 left-6';
      case 'top-center': return 'top-6 left-1/2 transform -translate-x-1/2';
      case 'bottom-right': return 'bottom-6 right-6';
      case 'bottom-center': return 'bottom-6 left-1/2 transform -translate-x-1/2';
      case 'bottom-left': return 'bottom-6 left-6';
      case 'top-right':
      default: return 'top-6 right-6';
    }
  };

  // Determine type class
  const typeClass = () => {
    switch(props.type) {
      case 'success': return 'bg-semantic-success-600 text-white';
      case 'error': return 'bg-semantic-error-600 text-white';
      case 'warning': return 'bg-semantic-warning-600 text-white';
      case 'info':
      default: return 'bg-primary-600 text-white';
    }
  };

  return (
    <Show when={isVisible()}>
      <div
        class={`fixed ${positionClass()} z-50 ${typeClass()} px-4 py-2 rounded ${shadows.lg} animate-fade-in-out`}
      >
        {props.message}
      </div>
    </Show>
  );
}

/**
 * Custom hook to display toasts
 * @returns Object with show function to display a toast
 */
export function useToast() {
  const [toast, setToast] = createSignal<ToastProps | null>(null);

  const show = (
    message: string,
    options?: {
      duration?: number;
      position?: ToastProps['position'];
      type?: ToastProps['type']
    }
  ) => {
    setToast({
      message,
      duration: options?.duration,
      position: options?.position,
      type: options?.type
    });

    // Auto-hide toast after duration
    setTimeout(() => {
      setToast(null);
    }, options?.duration ?? TOAST_DURATION_DEFAULT);
  };

  return {
    toast,
    show
  };
}