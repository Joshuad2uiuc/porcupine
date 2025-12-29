import type { Domain } from '@prisma/client';
import { type Component, For, Show } from 'solid-js';

import { Card } from '../../../shared/components';
import { utils, cards, buttons, animations, typography } from '../../../shared/styles/tailwind-patterns';

interface PendingDomainReviewProps {
  domains: Domain[];
  loading: boolean;
  onApprove: (domain: Domain) => void;
  onDeny: (domain: Domain) => void;
  onUpdateType: (domain: Domain, newType: Domain['type']) => void;
}

export const PendingDomainReview: Component<PendingDomainReviewProps> = (props) => {
  return (
    <Show when={props.domains.length > 0}>
      <Card>
        <div class="p-6">
          <h3 class={`text-lg font-semibold mb-4 ${utils.textPrimary} flex items-center gap-2`}>
            <span class={`inline-flex items-center justify-center w-6 h-6 bg-semantic-warning-100 text-semantic-warning-800 rounded-full ${typography.smallText} font-bold`}>
              {props.domains.length}
            </span>
            Pending Domain Review
          </h3>
          <p class={`${typography.smallText} ${utils.textSecondary} mb-4`}>
            These domains were automatically submitted when users tried to add content from unknown sources.
            Review and approve or deny each domain.
          </p>

          <div class="space-y-3">
            <For each={props.domains}>
              {(domain) => (
                <div class={`p-4 border rounded-lg ${cards.border} ${cards.background}`}>
                  <div class="flex items-center justify-between">
                    <div class="flex-1">
                      <div class="flex items-center gap-3">
                        <span class={`font-mono font-medium ${utils.textPrimary}`}>
                          {domain.name}
                        </span>
                        <span class={'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-semantic-warning-100 text-semantic-warning-800'}>
                          {domain.type}
                        </span>
                        <span class={`text-xs ${utils.textTertiary}`}>
                          Submitted {new Date(domain.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div class="flex gap-2">
                      <button
                        onClick={() => props.onApprove(domain)}
                        disabled={props.loading}
                        class={`px-3 py-1 text-sm ${buttons.success} rounded disabled:opacity-50 ${animations.colorTransition}`}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => props.onDeny(domain)}
                        disabled={props.loading}
                        class={`px-3 py-1 text-sm ${buttons.danger} rounded disabled:opacity-50 ${animations.colorTransition}`}
                      >
                        Deny
                      </button>
                      <select
                        aria-label={`Domain type for ${domain.name}`}
                        value={domain.type}
                        onChange={(e) => props.onUpdateType(domain, e.currentTarget.value as Domain['type'])}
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
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Card>
    </Show>
  );
};
