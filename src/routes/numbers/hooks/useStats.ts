import { createSignal, onMount } from 'solid-js';

import { apiClient } from '../../../api/client';
import type { GlobalStatsResponse } from '../../../api/services/user';

// Check if we're running on the client side
const isClient = () => typeof window !== 'undefined';

export function useStats() {
  const [stats, setStats] = createSignal<GlobalStatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = createSignal(false);

  // Simple fetch function
  const fetchStats = async() => {
    if (!isClient()) {return;}

    setStatsLoading(true);
    apiClient.getStats()
      .then((data) => {
        setStats(data);
      })
      .catch(() => {
        // Error handled by component state (stats remains null)
      })
      .finally(() => {
        setStatsLoading(false);
      });
  };

  onMount(() => {
    // Only fetch after mount (client-side only)
    if (isClient()) {
      fetchStats().catch(() => {
        // Error handled by component state
      });
    }
  });

  return {
    stats,
    statsLoading
  };
}
