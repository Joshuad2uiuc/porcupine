import { onMount, onCleanup } from 'solid-js';

import { useUIActions, useIsMobileLayout } from '../stores';

// Mobile layout breakpoint (very early transition for optimal UX)
const MOBILE_BREAKPOINT = 1280; // xl breakpoint - aggressive mobile transition

/**
 * MobileLayoutManager - Global mobile layout state management
 *
 * This component manages the global mobile layout state and automatically
 * collapses the sidebar when in mobile view. It should be included once
 * in the app tree, typically in RootLayout.
 */
export function MobileLayoutManager() {
  const uiActions = useUIActions();
  const isMobileLayout = useIsMobileLayout();

  // Test if hooks are working

  // Check screen size and update mobile state
  const checkScreenSize = () => {
    if (typeof window !== 'undefined') {
      const windowWidth = window.innerWidth;
      const isMobile = windowWidth < MOBILE_BREAKPOINT;
      const currentMobileState = isMobileLayout();


      // Only update if state actually changed
      if (isMobile !== currentMobileState) {
        uiActions().setMobileLayout(isMobile);
      }
    }
  };

  onMount(() => {
    // Initial check
    checkScreenSize();

    // Add resize listener
    window.addEventListener('resize', checkScreenSize);

    onCleanup(() => {
      window.removeEventListener('resize', checkScreenSize);
    });
  });

  // Note: Sidebar visibility is now controlled by the layout itself,
  // no need to auto-collapse/expand here since sidebars are conditionally rendered

  // This component doesn't render anything
  return null;
}

// Export the breakpoint for consistency across the app
export { MOBILE_BREAKPOINT };
