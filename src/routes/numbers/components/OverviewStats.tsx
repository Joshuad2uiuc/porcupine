import type { Component } from 'solid-js';

import type { GlobalStatsResponse } from '../../../api/services/user';
import { layouts, typography } from '../../../shared/styles/tailwind-patterns';

import { StatCard } from './StatCard';

interface OverviewStatsProps {
  stats: GlobalStatsResponse | null;
}

// Helper to safely extract stat values with default fallback
const getStatValue = (stats: GlobalStatsResponse | null, key: keyof GlobalStatsResponse['overview']): number => {
  // eslint-disable-next-line security/detect-object-injection
  return stats?.overview[key] ?? 0;
};

export const OverviewStats: Component<OverviewStatsProps> = (props) => (
  <div>
    <h2 class={typography.sectionTitle}>Platform Overview</h2>
    <div class={layouts.cardGrid}>
      <StatCard
        title="Total Users"
        value={getStatValue(props.stats, 'totalUsers')}
        subtitle="Registered accounts"
        color="text-primary-600 dark:text-primary-400"
      />
      <StatCard
        title="Total Content"
        value={getStatValue(props.stats, 'totalContent')}
        subtitle="Items cataloged"
        color="text-semantic-success-600 dark:text-semantic-success-400"
      />
      <StatCard
        title="Total Posts"
        value={getStatValue(props.stats, 'totalPosts')}
        subtitle="User posts"
        color="text-purple-600 dark:text-purple-400"
      />
      <StatCard
        title="Reading Lists"
        value={getStatValue(props.stats, 'totalLists')}
        subtitle="Created by users"
      />
      <StatCard
        title="Reading Queues"
        value={getStatValue(props.stats, 'totalQueues')}
        subtitle="Active queues"
      />
      <StatCard
        title="User Sessions"
        value={getStatValue(props.stats, 'totalSessions')}
        subtitle="Active sessions"
        color="text-orange-600 dark:text-orange-400"
      />
      <StatCard
        title="Active Users"
        value={getStatValue(props.stats, 'activeUsers')}
        subtitle="Last 30 days"
        color="text-emerald-600 dark:text-emerald-400"
      />
      <StatCard
        title="Recent Content"
        value={getStatValue(props.stats, 'recentContent')}
        subtitle="Last 7 days"
        color="text-cyan-600 dark:text-cyan-400"
      />
      <StatCard
        title="Domains"
        value={getStatValue(props.stats, 'totalDomains')}
        subtitle="Tracked domains"
      />
    </div>
  </div>
);
