import { For } from 'solid-js';

import { AdminPageCard } from './AdminPageCard';

interface AdminPage {
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  features: string[];
  planned?: boolean;
}

interface AdminPagesGridProps {
  pages: AdminPage[];
  onNavigate: (path: string, planned: boolean) => void;
}

export function AdminPagesGrid(props: AdminPagesGridProps) {
  return (
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <For each={props.pages}>{(page) => (
        <AdminPageCard page={page} onNavigate={props.onNavigate} />
      )}</For>
    </div>
  );
}
