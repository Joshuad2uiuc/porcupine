// External libraries
import { createSignal, createEffect } from 'solid-js';
import type { JSX } from 'solid-js';

import { useTheme, useUIActions, useIsMobileLayout } from '../../stores';
import { animations, utils } from '../../styles/tailwind-patterns';
import { MobileLayoutManager } from '../MobileLayoutManager';

import Footer from './Footer';
import Header from './Header';
import QuickView from './QuickView';
import Sidebar from './Sidebar';

// Type imports

const RootLayout = (props: { children: JSX.Element }) => {
  const theme = useTheme();
  const uiActions = useUIActions();
  const isMobileLayout = useIsMobileLayout();
  const [isSidebarOpen, setIsSidebarOpen] = createSignal(false);

  // Debug logging for mobile layout in root layout
  createEffect(() => {
    // Sidebar state tracking removed for production
  });

  const toggleSidebar = () => {
    const newState = !isSidebarOpen();
    setIsSidebarOpen(newState);
  };

  const toggleTheme = () => {
    const currentTheme = theme();

    if (currentTheme === 'dark') {
      uiActions().setTheme('light');
    } else if (currentTheme === 'light') {
      uiActions().setTheme('dark');
    } else {
      // If system, toggle to the opposite of current system preference
      const isSystemDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const newTheme = isSystemDark ? 'light' : 'dark';
      uiActions().setTheme(newTheme);
    }
  };

  // Apply theme to document element
  createEffect(() => {
    const currentTheme = theme();

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const documentElement = document.documentElement;

      // Remove existing theme classes
      documentElement.classList.remove('dark', 'light');

      if (currentTheme === 'dark') {
        documentElement.classList.add('dark');
      } else if (currentTheme === 'light') {
        documentElement.classList.add('light');
      } else {
        // System theme - check system preference
        const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isSystemDark) {
          documentElement.classList.add('dark');
        } else {
          documentElement.classList.add('light');
        }
      }
    }
  });

  // Track sidebar state changes
  createEffect(() => {
    // Sidebar state tracking removed for production
  });

  // Log initial theme state
  createEffect(() => {
    // Theme state tracking removed for production
  });

  return (
    <div class={`min-h-screen flex flex-col overflow-x-hidden ${utils.pageBackground}`}>
      {/* Global mobile layout state management */}
      <MobileLayoutManager />

      <Header
        onDarkModeToggle={toggleTheme}
        onMenuToggle={toggleSidebar}
      />
      <div class="flex flex-1 overflow-x-hidden">
        {/* Main Content Area */}
        <div class="flex flex-1 pt-20 overflow-x-hidden">
          <main
            class={`flex-1 ${utils.pageBackground} ${animations.slowTransition} w-full`}
          >
{isMobileLayout() ? (
              /* Mobile Layout - centered content */
              <div class="w-full flex justify-center overflow-x-hidden">
                <div class="w-full max-w-2xl px-2 pt-4 pb-6 overflow-x-hidden">
                  {props.children}
                </div>
              </div>
            ) : (
              /* Desktop Layout - with sidebars */
              <div class="flex w-full overflow-x-hidden">
                {/* Left Sidebar */}
                <div class="fixed left-4 top-20 w-64">
                  <Sidebar isOpen={isSidebarOpen()} onClose={() => setIsSidebarOpen(false)} class="sticky top-20" />
                </div>

                {/* Main Content Area */}
                <div class="flex-1 ml-80 mr-88 max-w-4xl overflow-x-hidden">
                  <div class="px-4 pt-4 pb-6 overflow-x-hidden">
                    {props.children}
                  </div>
                </div>

                {/* Right Sidebar */}
                <div class="fixed right-4 top-20 w-80">
                  <QuickView />
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Mobile Sidebar Overlay - only show on mobile */}
        {isMobileLayout() && (
          <div>
            <Sidebar isOpen={isSidebarOpen()} onClose={() => setIsSidebarOpen(false)} />
          </div>
        )}
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default RootLayout;
