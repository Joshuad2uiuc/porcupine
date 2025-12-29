import { For } from 'solid-js';

import { Card, Icon } from '../../../shared/components';
import { utils, shadows, animations } from '../../../shared/styles/tailwind-patterns';

interface AdminPage {
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  features: string[];
  planned?: boolean;
}

interface AdminPageCardProps {
  page: AdminPage;
  onNavigate: (path: string, planned: boolean) => void;
}

function getColorClasses(color: string, planned: boolean = false) {
  const opacity = planned ? 'opacity-60' : '';
  switch (color) {
    case 'blue':
      return `bg-primary-500 text-white ${opacity}`;
    case 'green':
      return `bg-green-500 text-white ${opacity}`;
    case 'purple':
      return `bg-purple-500 text-white ${opacity}`;
    case 'orange':
      return `bg-orange-500 text-white ${opacity}`;
    case 'indigo':
      return `bg-indigo-500 text-white ${opacity}`;
    case 'red':
      return `bg-red-500 text-white ${opacity}`;
    default:
      return `bg-primary-500 text-white ${opacity}`;
  }
}

function getButtonColorClass(color: string) {
  switch (color) {
    case 'blue':
      return 'text-primary-600 hover:text-primary-700';
    case 'green':
      return 'text-semantic-success-600 hover:text-semantic-success-700';
    case 'purple':
      return 'text-purple-600 hover:text-purple-700';
    case 'orange':
      return 'text-orange-600 hover:text-orange-700';
    case 'indigo':
      return 'text-indigo-600 hover:text-indigo-700';
    case 'red':
      return 'text-semantic-error-600 hover:text-semantic-error-700';
    default:
      return 'text-primary-600 hover:text-primary-700';
  }
}

export function AdminPageCard(props: AdminPageCardProps) {
  return (
    <Card class={`${shadows.md} ${animations.allTransition} hover:${shadows.lg} cursor-pointer ${props.page.planned ? 'opacity-75' : ''}`}>
      <div
        class="p-6 h-full"
        onClick={() => props.onNavigate(props.page.path, props.page.planned ?? false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            props.onNavigate(props.page.path, props.page.planned ?? false);
          }
        }}
        role="button"
        tabIndex={0}
      >
        {/* Icon and Title */}
        <div class="flex items-center mb-4">
          <div class={`w-10 h-10 rounded-lg ${getColorClasses(props.page.color, props.page.planned)} flex items-center justify-center mr-3`}>
            <Icon name={props.page.icon} size={20} />
          </div>
          <div class="flex-1">
            <h3 class={`text-lg font-semibold ${utils.textPrimary}`}>
              {props.page.title}
              {props.page.planned && (
                <span class="ml-2 text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                  Planned
                </span>
              )}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p class={`${utils.textSecondary} text-sm mb-4`}>
          {props.page.description}
        </p>

        {/* Features */}
        <div class="space-y-2">
          <For each={props.page.features}>{(feature) => (
            <div class="flex items-center">
              <Icon name="check-circle" size={16} class={`${props.page.planned ? utils.textQuaternary : 'text-semantic-success-500'} mr-2`} />
              <span class={`text-xs ${utils.textTertiary}`}>
                {feature}
              </span>
            </div>
          )}</For>
        </div>

        {/* Action */}
        <div class="mt-6 pt-4 border-t ${utils.border}">
          <button
            class={`text-sm font-medium ${props.page.planned ? utils.textQuaternary : getButtonColorClass(props.page.color)} ${animations.colorTransition}`}
            disabled={props.page.planned}
          >
            {props.page.planned ? 'Coming Soon' : 'Open →'}
          </button>
        </div>
      </div>
    </Card>
  );
}
