import type { User } from '@prisma/client';
import { createMemo } from 'solid-js';

import { Card } from '../../../shared/components';
import { utils, typography } from '../../../shared/styles/tailwind-patterns';

interface UserStatsProps {
  users: () => User[] | null;
}

export function UserStats(props: UserStatsProps) {
  const userStats = createMemo(() => {
    const userList = props.users();
    if (!userList) {return { total: 0, admins: 0, maintainers: 0, regularUsers: 0 };}

    const stats = { total: userList.length, admins: 0, maintainers: 0, regularUsers: 0 };

    for (const user of userList) {
      switch (user.role) {
        case 'ADMIN': stats.admins += 1; break;
        case 'MAINTAINER': stats.maintainers += 1; break;
        case 'USER': stats.regularUsers += 1; break;
      }
    }

    return stats;
  });

  return (
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Card>
        <div class="p-4">
          <div class={`${typography.pageTitle} font-bold ${utils.textPrimary}`}>
            {userStats().total}
          </div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Total Users</div>
        </div>
      </Card>
      <Card>
        <div class="p-4">
          <div class={`${typography.pageTitle} font-bold text-red-600`}>
            {userStats().admins}
          </div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Admins</div>
        </div>
      </Card>
      <Card>
        <div class="p-4">
          <div class={`${typography.pageTitle} font-bold text-primary-600`}>
            {userStats().maintainers}
          </div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Maintainers</div>
        </div>
      </Card>
      <Card>
        <div class="p-4">
          <div class={`${typography.pageTitle} font-bold text-green-600`}>
            {userStats().regularUsers}
          </div>
          <div class={`${typography.smallText} ${utils.textSecondary}`}>Regular Users</div>
        </div>
      </Card>
    </div>
  );
}

