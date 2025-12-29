import { utils } from '../../../shared/styles/tailwind-patterns';

export function AdminHeader() {
  return (
    <div class="mb-8">
      <h1 class={`text-3xl font-bold ${utils.textPrimary} mb-2`}>
        Admin Dashboard
      </h1>
      <p class={`${utils.textSecondary}`}>
        Manage and configure your Porcupine platform
      </p>
    </div>
  );
}
