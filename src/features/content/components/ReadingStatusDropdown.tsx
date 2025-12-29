import type { ReadingStatus } from '@prisma/client';
import { createMemo } from 'solid-js';
import type { JSX } from 'solid-js';

import { READING_STATUS_OPTIONS } from '../../../shared/types/readingStatusConfig';

import type { DropdownOption } from './ActionDropdown';
import { ActionDropdown } from './ActionDropdown';

interface ReadingStatusDropdownProps {
  isOpen: boolean;
  currentStatus?: ReadingStatus | null;
  onStatusChange: (status: ReadingStatus) => void;
  onClose: () => void;
  isDark: () => boolean;
}

export function ReadingStatusDropdown(props: ReadingStatusDropdownProps): JSX.Element {
  // Memoize dropdown options to avoid recreating array on every render
  // Only recomputes when currentStatus changes
  const dropdownOptions = createMemo((): DropdownOption[] => {
    return READING_STATUS_OPTIONS.map(option => ({
      id: option.value,
      label: option.label,
      icon: option.icon,
      iconColor: option.color,
      isSelected: props.currentStatus === option.value,
      onClick: () => {
        props.onStatusChange(option.value);
        props.onClose();
      }
    }));
  });

  return (
    <ActionDropdown
      isOpen={props.isOpen}
      title="Reading Status"
      options={dropdownOptions()}
      width="w-48"
    />
  );
}

export default ReadingStatusDropdown;
