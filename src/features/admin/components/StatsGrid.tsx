import { For } from 'solid-js';

import { StatsCard } from './StatsCard';

export interface Stat {
  value: number | string;
  label: string;
  valueColor?: string;
}

const GRID_COLUMNS_3 = 3;
const DEFAULT_COLUMNS = 4;
const GRID_COLUMNS_5 = 5;

type GridColumns = 2 | typeof GRID_COLUMNS_3 | typeof DEFAULT_COLUMNS | typeof GRID_COLUMNS_5;

interface StatsGridProps {
  stats: Stat[];
  columns?: GridColumns;
}

export function StatsGrid(props: StatsGridProps) {
  const gridClass = () => {
    const cols = props.columns ?? DEFAULT_COLUMNS;
    if (cols === GRID_COLUMNS_3) {
      return 'grid grid-cols-1 md:grid-cols-3 gap-4';
    }
    if (cols === GRID_COLUMNS_5) {
      return 'grid grid-cols-1 md:grid-cols-5 gap-4';
    }
    return 'grid grid-cols-1 md:grid-cols-4 gap-4';
  };

  return (
    <div class={gridClass()}>
      <For each={props.stats}>
        {(stat) => (
          <StatsCard
            value={stat.value}
            label={stat.label}
            valueColor={stat.valueColor}
          />
        )}
      </For>
    </div>
  );
}

