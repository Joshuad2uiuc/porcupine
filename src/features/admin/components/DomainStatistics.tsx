import type { Domain } from '@prisma/client';
import type { Component } from 'solid-js';

import { Card } from '../../../shared/components';
import { utils, typography } from '../../../shared/styles/tailwind-patterns';

interface DomainStatisticsProps {
  domains: Domain[];
  allowedCount: number;
  pendingCount: number;
  deniedCount: number;
  blockedCount: number;
}

export const DomainStatistics: Component<DomainStatisticsProps> = (props) => {
  const bookRelatedCount = () =>
    props.domains.filter(d => ['LIBRARY', 'PUBLISHER', 'BOOK_SELLER', 'BOOK_PLATFORM'].includes(d.type)).length;

  return (
    <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
      <Card>
        <div class="p-4 text-center">
          <div class={`text-2xl font-bold ${utils.textPrimary}`}>{props.domains.length}</div>
          <div class={`text-sm ${utils.textSecondary}`}>Total Domains</div>
        </div>
      </Card>
      <Card>
        <div class="p-4 text-center">
          <div class={`${typography.pageTitle} font-bold text-yellow-600`}>{props.pendingCount}</div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Pending Review</div>
        </div>
      </Card>
      <Card>
        <div class="p-4 text-center">
          <div class={`${typography.pageTitle} font-bold text-green-600`}>{props.allowedCount}</div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Approved</div>
        </div>
      </Card>
      <Card>
        <div class="p-4 text-center">
          <div class={`${typography.pageTitle} font-bold text-red-600`}>{props.deniedCount + props.blockedCount}</div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Denied/Blocked</div>
        </div>
      </Card>
      <Card>
        <div class="p-4 text-center">
          <div class={`${typography.pageTitle} font-bold text-primary-600`}>{bookRelatedCount()}</div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Book-Related</div>
        </div>
      </Card>
    </div>
  );
};
