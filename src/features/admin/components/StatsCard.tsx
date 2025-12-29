import { Card } from '../../../shared/components';
import { typography, utils } from '../../../shared/styles/tailwind-patterns';

interface StatsCardProps {
  value: number | string;
  label: string;
  valueColor?: string;
}

export function StatsCard(props: StatsCardProps) {
  return (
    <Card>
      <div class="p-4 text-center">
        <div class={`${typography.pageTitle} font-bold ${props.valueColor ?? utils.textPrimary}`}>
          {props.value}
        </div>
        <div class={`${typography.smallText} ${utils.textSecondary}`}>
          {props.label}
        </div>
      </div>
    </Card>
  );
}

