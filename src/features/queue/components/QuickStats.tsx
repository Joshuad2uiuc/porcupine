import { createSignal, Show, createEffect, For } from 'solid-js';

import { apiClient } from '../../../api/client';
import { utils, cards, shadows, animations } from '../../../shared/styles/tailwind-patterns';

interface StatsData {
  itemsInQueue: number;
  itemsRead: number;
  estimatedReadingTime: number;
  posts: number;
}

interface QuickStatsProps {
  className?: string;
}

export default function QuickStats(props: QuickStatsProps) {
  const [loading, setLoading] = createSignal(true);
  const [stats, setStats] = createSignal<StatsData>({
    itemsInQueue: 0,
    itemsRead: 0,
    estimatedReadingTime: 0,
    posts: 0
  });

  async function fetchStats() {
    setLoading(true);

    await apiClient.getCurrentUser();
    const statsData = await apiClient.getQueueStats();
    setStats(statsData);

    setLoading(false);
  }

  createEffect(() => {
    fetchStats().catch(() => {
      // Error handled by component state
    });
  });

  function formatReadingTime(minutes: number): string {
    const MINUTES_PER_HOUR = 60;
    if (minutes < MINUTES_PER_HOUR) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    const remainingMinutes = minutes % MINUTES_PER_HOUR;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  }

  const statItems = () => [
    {
      label: 'In Queue',
      value: stats().itemsInQueue.toString(),
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
    },
    {
      label: 'Items Read',
      value: stats().itemsRead.toString(),
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      label: 'Est. Reading Time',
      value: formatReadingTime(stats().estimatedReadingTime),
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      label: 'Posts',
      value: stats().posts.toString(),
      icon: 'M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z'
    }
  ];

  return (
    <div class={`${cards.background} rounded-lg border ${cards.border} overflow-hidden ${shadows.sm} ${props.className ?? ''}`}>
      <div class={`${cards.background} px-4 py-3 border-b ${cards.border}`}>
        <h3 class={`font-medium ${utils.textPrimary}`}>Quick Stats</h3>
      </div>

      <div class="p-4">
        <Show when={loading()}>
          <div class="grid grid-cols-2 gap-4">
            <For each={Array.from({ length: 4 })}>{() => (
              <div class="animate-pulse">
                <div class={`h-4 ${cards.background} rounded w-3/4 mb-2`} />
                <div class={`h-6 ${cards.background} rounded w-1/2`} />
              </div>
            )}</For>
          </div>
        </Show>

        <Show when={!loading()}>
          <div class="grid grid-cols-2 gap-4">
            <For each={statItems()}>{(stat) => (
              <div class={`p-3 rounded-lg ${cards.background} ${cards.border} border ${animations.colorTransition}`}>
                <div class="flex items-center justify-center gap-2 mb-1">
                  <svg
                    class={`w-4 h-4 ${utils.textSecondary}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={stat.icon} />
                  </svg>
                  <div class={`text-lg font-semibold ${utils.textPrimary}`}>
                    {stat.value}
                  </div>
                </div>
                <div class={`text-xs text-center ${utils.textTertiary}`}>
                  {stat.label}
                </div>
              </div>
            )}</For>
          </div>
        </Show>
      </div>
    </div>
  );
}
