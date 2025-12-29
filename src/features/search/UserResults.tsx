import { Show } from 'solid-js';

import { utils } from '../../shared/styles/tailwind-patterns';
import type { UserData } from '../../shared/types/user';
import Feed from '../feed/Feed';

import { UserSearchResult } from './components/UserSearchResult';

interface UserResultsProps {
  users: UserData[];
  query: string;
  isLoading: boolean;
  error?: string;
  total?: number;
}

export default function UserResults(props: UserResultsProps) {
  return (
    <Show when={!props.isLoading && !props.error && props.users.length > 0}>
      <div class="space-y-4">
        <h3 class={`text-md font-medium ${utils.textSecondary}`}>
          Users ({props.total ?? props.users.length})
        </h3>
        <Feed
          data={props.users}
          renderItem={(user: UserData) => (
            <UserSearchResult user={user} />
          )}
        />
      </div>
    </Show>
  );
}
