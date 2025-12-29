import type { Domain } from '@prisma/client';
import { type Component, For, Show } from 'solid-js';

import { Card } from '../../../shared/components';
import { utils, cards, buttons, animations, typography, status } from '../../../shared/styles/tailwind-patterns';

interface DomainTableProps {
  domains: Domain[];
  loading: boolean;
  onUpdateType: (domain: Domain, newType: Domain['type']) => void;
  onUpdateStatus: (domain: Domain, newStatus: 'PENDING' | 'APPROVED' | 'DENIED') => void;
  onToggleBlocked: (domain: Domain) => void;
  onDelete: (domain: Domain) => void;
}

interface DomainTableRowProps {
  domain: Domain;
  loading: boolean;
  onUpdateType: (domain: Domain, newType: Domain['type']) => void;
  onUpdateStatus: (domain: Domain, newStatus: 'PENDING' | 'APPROVED' | 'DENIED') => void;
  onToggleBlocked: (domain: Domain) => void;
  onDelete: (domain: Domain) => void;
}

const getStatusClass = (domainStatus: Domain['status']) => {
  switch (domainStatus) {
    case 'PENDING':
      return 'bg-semantic-warning-100 text-semantic-warning-800';
    case 'APPROVED':
      return status.success;
    case 'DENIED':
      return status.error;
    default:
      return status.neutral;
  }
};

const DomainTableRow: Component<DomainTableRowProps> = (props) => {
  return (
    <tr class={`border-b ${cards.border}`}>
      <td class={`py-3 ${utils.textPrimary} font-mono`}>{props.domain.name}</td>
      <td class="py-3">
        <select
          aria-label={`Domain type for ${props.domain.name}`}
          value={props.domain.type}
          onChange={(e) => props.onUpdateType(props.domain, e.currentTarget.value as Domain['type'])}
          disabled={props.loading}
          class={`text-xs px-2 py-1 rounded border ${cards.background} ${cards.border} ${utils.textPrimary}`}
        >
          <option value="GENERAL">General</option>
          <option value="ACADEMIC">Academic</option>
          <option value="LIBRARY">Library</option>
          <option value="PUBLISHER">Publisher</option>
          <option value="BOOK_PLATFORM">Book Platform</option>
          <option value="BOOK_SELLER">Book Seller</option>
        </select>
      </td>
      <td class="py-3">
        <span class={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(props.domain.status)}`}>
          {props.domain.status}
        </span>
      </td>
      <td class="py-3">
        <span class={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          props.domain.isBlocked ?
            status.error :
            status.success
        }`}>
          {props.domain.isBlocked ? 'Blocked' : 'Allowed'}
        </span>
      </td>
      <td class="py-3">
        <div class="flex gap-1 flex-wrap" role="group" aria-label={`Actions for ${props.domain.name}`}>
          <Show when={props.domain.status === 'PENDING'}>
            <button
              aria-label={`Approve ${props.domain.name}`}
              onClick={() => props.onUpdateStatus(props.domain, 'APPROVED')}
              disabled={props.loading}
              class={`px-2 py-1 text-xs ${buttons.success} rounded disabled:opacity-50 ${animations.colorTransition}`}
            >
              Approve
            </button>
            <button
              aria-label={`Deny ${props.domain.name}`}
              onClick={() => props.onUpdateStatus(props.domain, 'DENIED')}
              disabled={props.loading}
              class={`px-2 py-1 text-xs ${buttons.danger} rounded disabled:opacity-50 ${animations.colorTransition}`}
            >
              Deny
            </button>
          </Show>
          <Show when={props.domain.status !== 'PENDING'}>
            <button
              aria-label={`${props.domain.isBlocked ? 'Unblock' : 'Block'} ${props.domain.name}`}
              onClick={() => props.onToggleBlocked(props.domain)}
              disabled={props.loading}
              class={`px-2 py-1 text-xs rounded ${
                props.domain.isBlocked ?
                  `${buttons.success}` :
                  `${buttons.danger}`
              } disabled:opacity-50 ${animations.colorTransition}`}
            >
              {props.domain.isBlocked ? 'Unblock' : 'Block'}
            </button>
          </Show>
          <button
            aria-label={`Delete ${props.domain.name}`}
            onClick={() => props.onDelete(props.domain)}
            disabled={props.loading}
            class={`px-2 py-1 text-xs ${buttons.secondary} rounded disabled:opacity-50 ${animations.colorTransition}`}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
};

export const DomainTable: Component<DomainTableProps> = (props) => {
  return (
    <Card>
      <div class="p-6">
        <h3 class={`text-lg font-semibold mb-4 ${utils.textPrimary}`}>
          All Domains ({props.domains.length})
        </h3>

        <div class="overflow-x-auto">
          <table class={`w-full ${typography.smallText}`}>
            <thead>
              <tr class={`border-b ${cards.border}`}>
                <th class={`text-left py-2 ${utils.textPrimary}`}>Domain</th>
                <th class={`text-left py-2 ${utils.textPrimary}`}>Type</th>
                <th class={`text-left py-2 ${utils.textPrimary}`}>Review Status</th>
                <th class={`text-left py-2 ${utils.textPrimary}`}>Block Status</th>
                <th class={`text-left py-2 ${utils.textPrimary}`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              <For each={props.domains}>
                {(domain) => (
                  <DomainTableRow
                    domain={domain}
                    loading={props.loading}
                    onUpdateType={props.onUpdateType}
                    onUpdateStatus={props.onUpdateStatus}
                    onToggleBlocked={props.onToggleBlocked}
                    onDelete={props.onDelete}
                  />
                )}
              </For>
            </tbody>
          </table>
        </div>

        <Show when={props.domains.length === 0 && !props.loading}>
          <div class={`text-center py-8 ${utils.textTertiary}`}>
            No domains found. Add some domains to get started.
          </div>
        </Show>
      </div>
    </Card>
  );
};
