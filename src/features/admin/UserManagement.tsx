import type { User } from '@prisma/client';
import { createSignal, onMount } from 'solid-js';

import { apiClient } from '../../api/client';
import { utils } from '../../shared/styles/tailwind-patterns';
import { ErrorLogger } from '../../shared/utils/errorHandling';

import { UserStats } from './components/UserStats';
import { UserTable } from './components/UserTable';

// Check if we're running on the client side
const isClient = () => typeof window !== 'undefined';

export function UserManagement() {
  // SSR-safe resource creation - only create on client side
  const [users, setUsers] = createSignal<User[] | null>(null);
  const [usersLoading, setUsersLoading] = createSignal(false);

  // Create resource only on client side
  let refetchUsers: () => Promise<void> = () => Promise.resolve();

  // Simple fetch function
  const fetchUsers = async() => {
    if (!isClient()) {return;}

    setUsersLoading(true);
    const response = await apiClient.getAdminUsers();
    setUsers(response.users);
    setUsersLoading(false);
  };

  // Set refetchUsers to the fetch function
  refetchUsers = fetchUsers;

  onMount(() => {
    // Only fetch after mount (client-side only)
    if (isClient()) {
      fetchUsers().catch((error: Error) => {
        ErrorLogger.error(`Failed to fetch users: ${error.message}`, 'USER_MANAGEMENT', error);
      });
    }
  });

  const handleDeleteUser = async(userId: string, userName: string) => {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      return;
    }

    await apiClient.deleteAdminUser(userId);
    refetchUsers().catch((error: Error) => {
      ErrorLogger.error(`Failed to refetch users after delete: ${error.message}`, 'USER_MANAGEMENT', error);
    });
  };

  const handleRoleUpdate = async(userId: string, newRole: string) => {
    await apiClient.updateAdminUser(userId, { role: newRole });
    refetchUsers().catch((error: Error) => {
      ErrorLogger.error(`Failed to refetch users after role update: ${error.message}`, 'USER_MANAGEMENT', error);
    });
  };

  return (
    <div class="space-y-6">
      {/* Header */}
      <div class="flex justify-between items-center">
        <div>
          <h1 class={`text-3xl font-bold ${utils.textPrimary}`}>User Management</h1>
          <p class={`mt-1 ${utils.textSecondary}`}>
            Manage existing user accounts
          </p>
        </div>
      </div>

      {/* Stats */}
      <UserStats users={users} />

      {/* Users Table */}
      <UserTable
        users={users}
        loading={usersLoading}
        onRoleUpdate={handleRoleUpdate}
        onDeleteUser={handleDeleteUser}
      />
    </div>
  );
}
