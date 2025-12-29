import { utils } from '../styles/tailwind-patterns';

import type { ReadingStatus } from './content';

/**
 * UI configuration for reading statuses
 * Maps database enum values to display metadata (labels, icons, colors)
 *
 * This is the ONLY place where UI metadata for reading statuses should be defined.
 * The ReadingStatus enum from Prisma is the single source of truth.
 */
export interface ReadingStatusMetadata {
  label: string;
  icon: string;
  color: string;
}

export const READING_STATUS_CONFIG: Record<ReadingStatus, ReadingStatusMetadata> = {
  NONE: {
    label: 'Not Started',
    icon: 'circle',
    color: utils.textQuaternary
  },
  READING: {
    label: 'Reading',
    icon: 'book',
    color: 'text-primary-500'
  },
  PAUSED: {
    label: 'Paused',
    icon: 'clock',
    color: 'text-orange-500'
  },
  PARTIALLY_READ: {
    label: 'Partially Read',
    icon: 'book-open',
    color: 'text-semantic-warning-500'
  },
  COMPLETED: {
    label: 'Completed',
    icon: 'check-circle',
    color: 'text-semantic-success-500'
  }
};

/**
 * Get all reading status options as an array
 * Useful for dropdowns and iteration
 */
export const READING_STATUS_OPTIONS = Object.entries(READING_STATUS_CONFIG).map(
  ([status, metadata]) => ({
    value: status as ReadingStatus,
    ...metadata
  })
);

/**
 * Get metadata for a specific reading status
 * Returns null if status is null/undefined (no status set)
 */
export function getReadingStatusMetadata(status: ReadingStatus | null | undefined): ReadingStatusMetadata | null {
  if (!status) {return null;}

  switch (status) {
    case 'NONE':
      return READING_STATUS_CONFIG.NONE;
    case 'READING':
      return READING_STATUS_CONFIG.READING;
    case 'PAUSED':
      return READING_STATUS_CONFIG.PAUSED;
    case 'PARTIALLY_READ':
      return READING_STATUS_CONFIG.PARTIALLY_READ;
    case 'COMPLETED':
      return READING_STATUS_CONFIG.COMPLETED;
    default:
      return null;
  }
}

/**
 * Get the label for a reading status
 * Returns 'No Status' if status is null/undefined
 */
export function getReadingStatusLabel(status: ReadingStatus | null | undefined): string {
  if (!status) {return 'No Status';}

  switch (status) {
    case 'NONE':
      return READING_STATUS_CONFIG.NONE.label;
    case 'READING':
      return READING_STATUS_CONFIG.READING.label;
    case 'PAUSED':
      return READING_STATUS_CONFIG.PAUSED.label;
    case 'PARTIALLY_READ':
      return READING_STATUS_CONFIG.PARTIALLY_READ.label;
    case 'COMPLETED':
      return READING_STATUS_CONFIG.COMPLETED.label;
    default:
      return 'No Status';
  }
}

/**
 * Get the icon for a reading status
 * Returns 'circle' if status is null/undefined
 */
export function getReadingStatusIcon(status: ReadingStatus | null | undefined): string {
  if (!status) {return 'circle';}

  switch (status) {
    case 'NONE':
      return READING_STATUS_CONFIG.NONE.icon;
    case 'READING':
      return READING_STATUS_CONFIG.READING.icon;
    case 'PAUSED':
      return READING_STATUS_CONFIG.PAUSED.icon;
    case 'PARTIALLY_READ':
      return READING_STATUS_CONFIG.PARTIALLY_READ.icon;
    case 'COMPLETED':
      return READING_STATUS_CONFIG.COMPLETED.icon;
    default:
      return 'circle';
  }
}

/**
 * Get the color for a reading status
 * Returns quaternary text color if status is null/undefined
 */
export function getReadingStatusColor(status: ReadingStatus | null | undefined): string {
  if (!status) {return utils.textQuaternary;}

  switch (status) {
    case 'NONE':
      return READING_STATUS_CONFIG.NONE.color;
    case 'READING':
      return READING_STATUS_CONFIG.READING.color;
    case 'PAUSED':
      return READING_STATUS_CONFIG.PAUSED.color;
    case 'PARTIALLY_READ':
      return READING_STATUS_CONFIG.PARTIALLY_READ.color;
    case 'COMPLETED':
      return READING_STATUS_CONFIG.COMPLETED.color;
    default:
      return utils.textQuaternary;
  }
}

