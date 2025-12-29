import { Card } from '../../../shared/components';
import { utils } from '../../../shared/styles/tailwind-patterns';

export function AdminHelpSection() {
  return (
    <Card class="mt-8">
      <div class="p-6">
        <h3 class={`text-lg font-semibold ${utils.textPrimary} mb-4`}>
          Need Help?
        </h3>
        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <h4 class={`font-medium ${utils.textPrimary} mb-2`}>
              Available Features
            </h4>
            <ul class={`text-sm ${utils.textSecondary} space-y-1`}>
              <li>• Domain Management - Fully functional</li>
              <li>• User Management - Create & manage users</li>
              <li>• User permissions system</li>
              <li>• Content editing capabilities</li>
            </ul>
          </div>
          <div>
            <h4 class={`font-medium ${utils.textPrimary} mb-2`}>
              Coming Soon
            </h4>
            <ul class={`text-sm ${utils.textSecondary} space-y-1`}>
              <li>• Content moderation tools</li>
              <li>• System analytics dashboard</li>
              <li>• Email invitation system</li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}
