import type { Accessor } from 'solid-js';

import { Card, Icon } from '../../../shared/components';
import { utils } from '../../../shared/styles/tailwind-patterns';

interface AdminUserInfoProps {
  user: Accessor<{ name: string; role: string } | null>;
}

export function AdminUserInfo(props: AdminUserInfoProps) {
  return (
    <Card class="mb-8">
      <div class="p-6">
        <div class="flex items-center space-x-4">
          <div class={'w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center'}>
            <Icon name="user" size={24} class="text-white" />
          </div>
          <div>
            <h2 class={`text-lg font-semibold ${utils.textPrimary}`}>
              Welcome, {props.user()?.name}
            </h2>
            <p class={`${utils.textSecondary} text-sm`}>
              Role: {props.user()?.role} | Access Level: Administrative
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
