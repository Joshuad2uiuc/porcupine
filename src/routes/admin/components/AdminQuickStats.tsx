import { Card } from '../../../shared/components';
import { utils, typography } from '../../../shared/styles/tailwind-patterns';

export function AdminQuickStats() {
  return (
    <div class="mt-8">
      <h2 class={`text-xl font-semibold ${utils.textPrimary} mb-4`}>
        Quick Stats
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div class="p-4 text-center">
            <div class={`${typography.pageTitle} font-bold ${utils.textPrimary}`}>2</div>
            <div class={`text-sm ${utils.textSecondary}`}>Admin Pages</div>
          </div>
        </Card>
        <Card>
          <div class="p-4 text-center">
            <div class={`${typography.pageTitle} font-bold text-semantic-success-500`}>Active</div>
            <div class={`text-sm ${utils.textSecondary}`}>System Status</div>
          </div>
        </Card>
        <Card>
          <div class="p-4 text-center">
            <div class={`${typography.pageTitle} font-bold ${utils.textPrimary}`}>v1.0</div>
            <div class={`text-sm ${utils.textSecondary}`}>Platform Version</div>
          </div>
        </Card>
        <Card>
          <div class="p-4 text-center">
            <div class={`${typography.pageTitle} font-bold text-primary-600`}>4</div>
            <div class={`text-sm ${utils.textSecondary}`}>Planned Features</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
