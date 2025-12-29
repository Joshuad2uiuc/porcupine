import { onMount, onCleanup } from 'solid-js';

/**
 * Custom hook for library mount/unmount lifecycle
 */
export function useLibraryMount(
  setTotalCount: (count: number) => void,
  loadFilteredLibrary: () => Promise<void>,
  handleClickOutside: (e: MouseEvent) => void,
  handleWindowFocus: () => void,
  existingTotal: number
) {
  onMount(() => {
    // Set initial count from existing store if available
    if (existingTotal > 0) {
      setTotalCount(existingTotal);
    }

    // Load initial library data with filters
    loadFilteredLibrary().catch(() => {
      // Error handled by component state
    });

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('focus', handleWindowFocus);

    onCleanup(() => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('focus', handleWindowFocus);
    });
  });
}
