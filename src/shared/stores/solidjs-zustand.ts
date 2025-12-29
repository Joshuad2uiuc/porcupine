/**
 * SolidJS integration for Zustand stores
 *
 * This provides reactive access to Zustand stores for SolidJS applications
 */

import { createSignal, createEffect, onCleanup } from 'solid-js';
import type { StoreApi } from 'zustand';

/**
 * Creates SolidJS-compatible store access with reactivity
 */
export function createStoreSelectors<T>(store: StoreApi<T>) {
  return {
    // Direct store access - components can call these directly
    getState: () => store.getState(),
    setState: store.setState,
    subscribe: store.subscribe,

    // Reactive store hook for SolidJS
    useStore: <U>(selector?: (state: T) => U) => {
      const initialValue = selector ? selector(store.getState()) : store.getState() as unknown as U;
      const [state, setState] = createSignal(initialValue);

      // Use createEffect to properly track the subscription
      createEffect(() => {
        const unsubscribe = store.subscribe((newState) => {
          const newValue = selector ? selector(newState) : newState as unknown as U;
          setState(() => newValue);
        });

        onCleanup(() => {
          unsubscribe();
        });
      });

      return state;
    }
  };
}
