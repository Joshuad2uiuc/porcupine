import { createSignal } from 'solid-js';


const MESSAGE_TIMEOUT_MS = 3000;

interface MutationOptions {
  onSuccess?: (data?: unknown) => void | Promise<void>;
  onError?: (error: Error) => void;
  successMessage?: string;
  errorMessage?: string;
  logContext: {
    component: string;
    action: string;
    tags?: string[];
  };
}

export function useAdminMutation<T = unknown,>() {
  const [loading, setLoading] = createSignal(false);
  const [message, setMessage] = createSignal<{ type: 'success' | 'error', text: string } | null>(null);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), MESSAGE_TIMEOUT_MS);
  };

  const mutate = async(
    mutationFn: () => Promise<T>,
    options: MutationOptions
  ): Promise<T> => {
    setLoading(true);

    const result = await mutationFn();

    if (options.successMessage) {
      showMessage('success', options.successMessage);
    }

    if (options.onSuccess) {
      await options.onSuccess(result);
    }

    setLoading(false);
    return result;
  };

  return {
    loading,
    message,
    mutate,
    showMessage
  };
}

