/**
 * Global State Management with Zustand (UI only)
 *
 * This file contains the main application store for UI state.
 * Authentication is handled separately via cookie-based simple auth module.
 */

import { persist, devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { createStore } from 'zustand/vanilla';

import type {
  UIState,
  NotificationState
} from '../types';


import { createStoreSelectors } from './solidjs-zustand';

// Export feature-specific stores - explicit exports to avoid naming conflicts
export {
  // SolidJS Zustand utilities
  createStoreSelectors
} from './solidjs-zustand';

// Main Application State Interface (Auth removed - handled by simple auth module)
interface AppState {
  // UI state
  ui: UIState;

  // Actions
  actions: {
    // UI actions
    setTheme: (theme: UIState['theme']) => void;
    toggleSidebar: () => void;
    setSidebarCollapsed: (collapsed: boolean) => void;
    setMobileLayout: (isMobile: boolean) => void;
    addNotification: (notification: Omit<NotificationState, 'id'>) => void;
    removeNotification: (id: string) => void;
    clearNotifications: () => void;
    setActiveModal: (modal: string | null) => void;
    setOnlineStatus: (isOnline: boolean) => void;
  };
}

// Initial state values
const initialUIState: UIState = {
  theme: 'system',
  sidebarCollapsed: false,
  isMobileLayout: false,
  notifications: [],
  activeModal: null,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
};


// Create the main application store using vanilla Zustand (no auth state)
const appStore = createStore<AppState>()(
  devtools(
    persist(
      immer((set) => ({
        // Initial state
        ui: initialUIState,

        // Actions
        actions: {
          // UI actions
          setTheme: (theme) => set((state) => {
            state.ui.theme = theme;
          }),

          toggleSidebar: () => set((state) => {
            state.ui.sidebarCollapsed = !state.ui.sidebarCollapsed;
          }),

          setSidebarCollapsed: (collapsed) => set((state) => {
            state.ui.sidebarCollapsed = collapsed;
          }),

          setMobileLayout: (isMobile) => set((state) => {
            state.ui.isMobileLayout = isMobile;
          }),

          addNotification: (notification) => set((state) => {
            const RADIX_BASE_36 = 36;
            const RANDOM_ID_LENGTH = 9;
            const id = `notification-${Date.now()}-${Math.random().toString(RADIX_BASE_36).substr(2, RANDOM_ID_LENGTH)}`;
            const newNotification: NotificationState = {
              id,
              ...notification,
            };

            state.ui.notifications.push(newNotification);

            // Limit to max notifications
            const MAX_NOTIFICATIONS = 5;
            if (state.ui.notifications.length > MAX_NOTIFICATIONS) {
              state.ui.notifications.shift();
            }
          }),

          removeNotification: (id) => set((state) => {
            state.ui.notifications = state.ui.notifications.filter(n => n.id !== id);
          }),

          clearNotifications: () => set((state) => {
            state.ui.notifications = [];
          }),

          setActiveModal: (modal) => set((state) => {
            state.ui.activeModal = modal;
          }),

          setOnlineStatus: (isOnline) => set((state) => {
            state.ui.isOnline = isOnline;
          }),
        },
      })),
      {
        name: 'porcupine-app-state',
        partialize: (state) => ({
          // Only persist UI preferences (no auth data)
          ui: {
            theme: state.ui.theme,
            sidebarCollapsed: state.ui.sidebarCollapsed,
          },
        }),
      }
    ),
    {
      name: 'PorcupineAppStore',
    }
  )
);

// Export the store instance for direct access
export { appStore };

// Create SolidJS-compatible hooks
const { useStore: useAppStore } = createStoreSelectors(appStore);

// UI-only selectors (auth removed)
export const useUI = () => useAppStore((state) => state.ui);
export const useUIActions = () => useAppStore((state) => ({
  setTheme: state.actions.setTheme,
  toggleSidebar: state.actions.toggleSidebar,
  setSidebarCollapsed: state.actions.setSidebarCollapsed,
  setMobileLayout: state.actions.setMobileLayout,
  addNotification: state.actions.addNotification,
  removeNotification: state.actions.removeNotification,
  clearNotifications: state.actions.clearNotifications,
  setActiveModal: state.actions.setActiveModal,
  setOnlineStatus: state.actions.setOnlineStatus,
}));


// UI utility hooks - now reactive
export const useTheme = () => useAppStore((state) => state.ui.theme);
export const useNotifications = () => useAppStore((state) => state.ui.notifications);
export const useIsOnline = () => useAppStore((state) => state.ui.isOnline);
export const useIsMobileLayout = () => useAppStore((state) => state.ui.isMobileLayout);
export const useSidebarCollapsed = () => useAppStore((state) => state.ui.sidebarCollapsed);

