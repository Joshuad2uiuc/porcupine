import type { User } from '@prisma/client';
import { For, Show } from 'solid-js';

import { Card, Button, Select, Icon } from '../../../shared/components';
import { utils, cards, buttons, forms, animations, shadows, typography } from '../../../shared/styles/tailwind-patterns';
import { ErrorLogger } from '../../../shared/utils/errorHandling';

interface UserTableProps {
  users: () => User[] | null;
  loading: () => boolean;
  onRoleUpdate: (userId: string, newRole: string) => Promise<void>;
  onDeleteUser: (userId: string, userName: string) => Promise<void>;
}

const formatDate = (date: Date | string) => {
  const dateObj = date instanceof Date ? date : new Date(date);
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// eslint-disable-next-line max-lines-per-function -- Table component with many columns, refactor planned
export function UserTable(props: UserTableProps) {
  return (
    <Card class={shadows.md}>
      <div class="overflow-x-auto">
        <Show when={props.loading()}>
          <div class="flex justify-center items-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
            <span class={`ml-3 ${utils.textSecondary}`}>Loading users...</span>
          </div>
        </Show>

        <Show when={props.users() && !props.loading()}>
          <table class="w-full">
            <thead class={`border-b ${cards.border}`}>
              <tr>
                <th class={`text-left py-3 px-4 font-medium ${utils.textSecondary} text-sm`}>
                  User
                </th>
                <th class={`text-left py-3 px-4 font-medium ${utils.textSecondary} text-sm`}>
                  Role
                </th>
                <th class={`text-left py-3 px-4 font-medium ${utils.textSecondary} text-sm`}>
                  Activity
                </th>
                <th class={`text-left py-3 px-4 font-medium ${utils.textSecondary} text-sm`}>
                  Created
                </th>
                <th class={`text-right py-3 px-4 font-medium ${utils.textSecondary} text-sm`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <For each={props.users()}>
                {(user) => (
                  <tr class={`border-b ${cards.border} ${animations.allTransition} hover:${utils.hoverBackground}`} aria-label={`User ${user.name}`}>
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <td class="py-3 px-4">
                      <div>
                        <div class={`font-medium ${utils.textPrimary}`}>
                          {user.name}
                        </div>
                        <div class={`text-sm ${utils.textSecondary}`}>
                          {user.email}
                        </div>
                        <div class={`text-sm ${utils.textTertiary}`}>
                          @{user.handle}
                        </div>
                      </div>
                    </td>
                    <td class="py-3 px-4">
                      <Select
                        value={user.role}
                        onChange={(newRole) => {
                          props.onRoleUpdate(user.id, newRole).catch((error: Error) => {
                            ErrorLogger.error(`Failed to update role for user ${user.id}: ${error.message}`, 'USER_TABLE', error);
                          });
                        }}
                        options={[
                          { value: 'USER', label: 'User' },
                          { value: 'MAINTAINER', label: 'Maintainer' },
                          { value: 'ADMIN', label: 'Admin' }
                        ]}
                        class={`text-sm ${forms.inputBase}`}
                        aria-label={`Change role for ${user.name}`}
                      />
                    </td>
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <td class="py-3 px-4">
                      <div class={`${typography.smallText} space-y-1`}>
                        <div class={utils.textSecondary}>
                          Activity data not available
                        </div>
                      </div>
                    </td>
                    <td class="py-3 px-4">
                      <span class={`text-sm ${utils.textSecondary}`}>
                        {formatDate(user.createdAt)}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <div class="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            props.onDeleteUser(user.id, user.name).catch((error: Error) => {
                              ErrorLogger.error(`Failed to delete user ${user.id}: ${error.message}`, 'USER_TABLE', error);
                            });
                          }}
                          class={buttons.danger}
                          aria-label={`Delete user ${user.name}`}
                        >
                          <Icon name="trash" size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </Show>
      </div>
    </Card>
  );
}

