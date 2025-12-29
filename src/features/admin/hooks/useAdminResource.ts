import { createSignal, createEffect } from 'solid-js';

import { ErrorLogger } from '../../../shared/utils/errorHandling';

interface ResourceOptions<T,> {
  fetchFn: () => Promise<T>;
  logContext: {
    component: string;
    action: string;
    tags?: string[];
  };
  errorMessage?: string;
}

export function useAdminResource<T,>(options: ResourceOptions<T>) {
  const [data, setData] = createSignal<T | null>(null);
  const [loading, setLoading] = createSignal(false);

  const load = async() => {
    setLoading(true);
    const result = await options.fetchFn();
    setData(() => result);
    setLoading(false);
  };

  createEffect(() => {
    load().catch((error: Error) => {
      ErrorLogger.error(
        options.errorMessage ?? `Admin resource load failed: ${error.message}`,
        options.logContext.component,
        error
      );
    });
  });

  return {
    data,
    loading,
    refetch: load
  };
}

