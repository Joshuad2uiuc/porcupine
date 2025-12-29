import { Title } from '@solidjs/meta';
import { For, Show } from 'solid-js';


import { OverviewStats } from './numbers/components/OverviewStats';
import { SectionCard } from './numbers/components/SectionCard';
import { useStats } from './numbers/hooks/useStats';

import type { GlobalStatsResponse } from '~/api/services/user';
import { layouts, typography, utils, status } from '~/shared/styles/tailwind-patterns';

// Component for content by type section
function ContentByTypeSection(props: { stats: GlobalStatsResponse | null }) {
  return (
    <SectionCard title="Content by Type">
      <div class="space-y-3">
        <For each={props.stats?.contentByType ?? []}>
          {(item) => (
            <div class="flex justify-between items-center">
              <span class={`${utils.textSecondary} capitalize`}>
                {item.type.toLowerCase().replace('_', ' ')}
              </span>
              <span class={`font-medium ${utils.textPrimary}`}>
                {item.count.toLocaleString()}
              </span>
            </div>
          )}
        </For>
      </div>
    </SectionCard>
  );
}

// Component for users by role section
function UsersByRoleSection(props: { stats: GlobalStatsResponse | null }) {
  return (
    <SectionCard title="Users by Role">
      <div class="space-y-3">
        <For each={props.stats?.usersByRole ?? []}>
          {(item) => (
            <div class="flex justify-between items-center">
              <span class={`${utils.textSecondary} capitalize`}>
                {item.role.toLowerCase()}
              </span>
              <span class={`font-medium ${utils.textPrimary}`}>
                {item.count.toLocaleString()}
              </span>
            </div>
          )}
        </For>
      </div>
    </SectionCard>
  );
}

// Component for top domains section
function TopDomainsSection(props: { stats: GlobalStatsResponse | null }) {
  return (
    <SectionCard title="Top Content Domains">
      <div class="space-y-3">
        <For each={props.stats?.topDomains.slice(0, 10) ?? []}>
          {(domain) => (
            <div class="flex justify-between items-center">
              <div class="flex items-center gap-2">
                <span class={utils.textSecondary}>
                  {domain.name}
                </span>
                {domain.isBlocked && (
                  <span class={`${status.error} ${status.badge}`}>
                    Blocked
                  </span>
                )}
              </div>
              <span class={`font-medium ${utils.textPrimary}`}>
                {domain.count.toLocaleString()}
              </span>
            </div>
          )}
        </For>
      </div>
    </SectionCard>
  );
}

export default function NumbersPage() {
  const { stats, statsLoading } = useStats();

  return (
    <div class={layouts.pageContainer}>
      <Title>Numbers Dashboard | Porcupine</Title>

      <div class="mb-8">
        <h1 class={typography.pageTitle}>Dashboard for Nerds</h1>
        <p class={typography.bodyText}>
          All the statistics about your reading platform
        </p>
      </div>

      <Show when={statsLoading()}>
        <div class={`${utils.textSecondary} text-center py-8`}>
          Loading statistics...
        </div>
      </Show>

      <Show when={stats() && !statsLoading()}>
        <div class="space-y-8">
          <OverviewStats stats={stats()} />
          <ContentByTypeSection stats={stats()} />
          <UsersByRoleSection stats={stats()} />
          <TopDomainsSection stats={stats()} />
        </div>
      </Show>
    </div>
  );
}
