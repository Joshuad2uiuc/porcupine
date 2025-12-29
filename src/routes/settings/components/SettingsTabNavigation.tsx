import { For } from 'solid-js';
import type { Component } from 'solid-js';

import { Icon } from '../../../shared/components';
import { utils, animations } from '../../../shared/styles/tailwind-patterns';

export type SettingsTab = 'account' | 'import';

interface Tab {
  id: SettingsTab;
  label: string;
  icon: string;
}

interface SettingsTabNavigationProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}

const tabs: Tab[] = [
  { id: 'account', label: 'Account', icon: 'user' },
  { id: 'import', label: 'Import', icon: 'upload' }
];

const SettingsTabNavigation: Component<SettingsTabNavigationProps> = (props) => {
  return (
    <div class={`flex space-x-1 mb-6 border-b ${utils.border}`}>
      <For each={tabs}>{(tab) => (
        <button
          onClick={() => props.onTabChange(tab.id)}
          class={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg ${animations.colorTransition} ${
            props.activeTab === tab.id ?
              `${utils.textPrimary} border-b-2 border-primary-500 bg-primary-50 dark:bg-primary-900/20` :
              `${utils.textSecondary} hover:${utils.textPrimary} hover:bg-gray-100 dark:hover:bg-gray-800`
          }`}
        >
          <Icon name={tab.icon} size={16} />
          {tab.label}
        </button>
      )}</For>
    </div>
  );
};

export default SettingsTabNavigation;
