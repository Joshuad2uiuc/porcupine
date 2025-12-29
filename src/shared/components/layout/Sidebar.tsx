import { useIsMobileLayout } from '../../stores';
import { cards, shadows } from '../../styles/tailwind-patterns';

import SidebarNavLinks from './SidebarNavLinks';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  class?: string;
}

export default function Sidebar(props: SidebarProps) {
  const isMobileLayout = useIsMobileLayout();

  // Debug logging for sidebar mobile state
  // Sidebar state tracking removed for production

  const getSidebarClasses = () => {
    if (isMobileLayout()) {
      const transformClass = props.isOpen ? 'translate-x-0' : '-translate-x-full';
      const backgroundClass = props.isOpen ? cards.background : '';
      return `fixed top-16 bottom-0 left-0 border-r ${cards.border} ${shadows.lg} ${transformClass} ${backgroundClass}`;
    } else {
      return 'shrink-0 pt-4 pl-6 pb-20 block translate-x-0 bg-transparent border-0 shadow-none';
    }
  };

  return (
    <>
      {/* Mobile overlay when sidebar is open - only on mobile */}
      {props.isOpen && isMobileLayout() && (
        <div
          class="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={props.onClose}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && props.onClose) {
              props.onClose();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
        />
      )}

      {/* Compact Sidebar - Mobile: sliding overlay, Desktop: always visible */}
      <aside
        class={`w-64 z-50 transform transition-transform duration-300 ease-in-out
               ${getSidebarClasses()}
               ${props.class ?? ''}`}
      >
        {/* Navigation Card */}
        <div class={`${cards.background} p-4 ${
          isMobileLayout() ? '' : `rounded-lg border ${cards.border} ${shadows.sm} mb-6`
        }`}>
          <SidebarNavLinks onClose={props.onClose} />
        </div>
      </aside>
    </>
  );
}
