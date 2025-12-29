import { Show, createSignal } from 'solid-js';

import { Button } from '../../../shared/components';
import { utils, animations, cards } from '../../../shared/styles/tailwind-patterns';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger';
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmationModal(props: ConfirmationModalProps) {
  const [isProcessing, setIsProcessing] = createSignal(false);

  const handleConfirm = async() => {
    setIsProcessing(true);
    await props.onConfirm();
    setIsProcessing(false);
  };

  return (
    <Show when={props.isOpen}>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        class="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/50 dark:bg-neutral-950/70 p-4"
        onClick={() => props.onCancel()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            props.onCancel();
          }
        }}
      >
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <div
          role="document"
          tabindex="-1"
          class={`${cards.background} ${cards.border} border rounded-lg shadow-lg max-w-md w-full p-6 ${animations.allTransition}`}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <h2 class={`text-xl font-bold ${utils.textPrimary} mb-2`}>
            {props.title}
          </h2>
          <p class={`${utils.textSecondary} mb-6`}>
            {props.message}
          </p>
          <div class="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => props.onCancel()}
              disabled={isProcessing()}
            >
              {props.cancelText ?? 'Cancel'}
            </Button>
            <Button
              variant={props.confirmVariant ?? 'primary'}
              onClick={() => {
                handleConfirm().catch(() => {
                  setIsProcessing(false);
                });
              }}
              disabled={isProcessing()}
            >
              {isProcessing() ? 'Processing...' : (props.confirmText ?? 'Confirm')}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}

