import { For, createMemo } from 'solid-js';

import { typography } from '../../../shared/styles/tailwind-patterns';
import type { UserData } from '../../../shared/types/user';

import { UserSearchResult } from './UserSearchResult';

interface UserResultsSectionProps {
  userResults: UserData[];
  userTotal: number | undefined;
}

export function UserResultsSection(props: UserResultsSectionProps) {
  const userCount = createMemo(() => {
    if (props.userTotal != null) {
      return `(${props.userTotal})`;
    }
    return `(${props.userResults.length})`;
  });

  return (
    <div class="space-y-4">
      <h3 class={typography.subsectionTitle}>
        Users {userCount()}
      </h3>
      <div class="space-y-3">
        <For each={props.userResults}>{user => (
          <UserSearchResult user={user} />
        )}</For>
      </div>
    </div>
  );
}
