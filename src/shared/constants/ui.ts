/**
 * UI Constants
 *
 * Centralized UI-related constants for animations, timeouts, and visual feedback.
 */

// Animation durations (in milliseconds)
export const ANIMATION_DURATION_FAST = 150;
export const ANIMATION_DURATION_NORMAL = 300;
export const ANIMATION_DURATION_SLOW = 500;

// Debounce and throttle delays (in milliseconds)
export const DEBOUNCE_DELAY_SHORT = 150;
export const DEBOUNCE_DELAY_NORMAL = 300;
export const DEBOUNCE_DELAY_LONG = 500;
export const DEBOUNCE_DELAY_SEARCH = 300;
export const DEBOUNCE_DELAY_LIBRARY_SEARCH = 500; // Increased debounce time for library search UX

// Auto-hide timeouts (in milliseconds)
export const TOAST_DURATION_SHORT = 2000;
export const TOAST_DURATION_NORMAL = 3000;
export const TOAST_DURATION_LONG = 5000;
export const TOAST_DURATION_CRITICAL = 8000; // For critical errors
export const TOAST_DURATION_DEFAULT = 1500; // Default toast duration for quick notifications

// Navigation delays (in milliseconds)
export const NAVIGATION_DELAY_MS = 500;
export const MOBILE_SEARCH_BLUR_DELAY_MS = 150; // Delay before closing mobile search to allow click events

// Loading states
export const MIN_LOADING_DURATION = 300;
export const SKELETON_SHIMMER_DURATION = 1500;

// Layout and sizing
export const MAX_CONTAINER_WIDTH = 1200;
export const MAX_CONTENT_WIDTH = 800;
export const SIDEBAR_WIDTH = 250;
export const HEADER_HEIGHT = 64;

// Grid and list constants
export const DEFAULT_GRID_COLUMNS = 3;
export const DEFAULT_LIST_ITEMS = 20;
export const INFINITE_SCROLL_THRESHOLD = 200;
export const GRID_COLUMNS_SM = 3;
export const GRID_COLUMNS_MD = 4;
export const GRID_COLUMNS_LG = 5;
export const GRID_COLUMNS_XL = 6;
export const DISPLAY_LIMIT_SMALL = 3;
export const DISPLAY_LIMIT_MEDIUM = 5;
export const DISPLAY_LIMIT_LARGE = 50;
export const SKELETON_LOADING_ITEMS_COUNT = 6; // Number of skeleton items to show while loading

// Icon sizes (in pixels)
export const ICON_SIZE_SMALL = 20;
export const ICON_SIZE_MEDIUM = 24;
export const ICON_SIZE_LARGE = 32;

// Spinner sizes (in pixels)
export const SPINNER_SIZE_XS = 3.5;
export const SPINNER_SIZE_SMALL = 4;
export const SPINNER_SIZE_MEDIUM = 5;
export const SPINNER_SIZE_LARGE = 8;
export const SPINNER_SIZE_XL = 12;

// Border widths (in pixels)
export const BORDER_WIDTH_THIN = 1;
export const BORDER_WIDTH_NORMAL = 2;

// Z-index layers
export const Z_INDEX_STICKY = 100;
export const Z_INDEX_DROPDOWN = 1000;
export const Z_INDEX_DROPDOWN_MAX = 99999; // Maximum z-index for dropdowns that need to be on top
export const Z_INDEX_MODAL = 2000;
export const Z_INDEX_TOOLTIP = 3000;
export const Z_INDEX_TOAST = 5000;

// Opacity values
export const OPACITY_DISABLED = 0.5;
export const OPACITY_HOVER = 0.8;
export const OPACITY_OVERLAY = 0.9;

// Scale values for transforms
export const SCALE_HOVER = 1.05;
export const SCALE_ACTIVE = 0.95;
export const SCALE_ZOOM_IN = 1.4;

// Border radius (in pixels)
export const BORDER_RADIUS_SMALL = 4;
export const BORDER_RADIUS_MEDIUM = 6;
export const BORDER_RADIUS_LARGE = 8;

// Spacing multipliers
export const SPACING_UNIT = 4;
export const SPACING_2X = 8;
export const SPACING_3X = 12;
export const SPACING_4X = 16;
export const SPACING_6X = 24;
export const SPACING_8X = 32;

// Viewport breakpoints (in pixels)
export const BREAKPOINT_SM = 640;
export const BREAKPOINT_MD = 768;
export const BREAKPOINT_LG = 1024;
export const BREAKPOINT_XL = 1280;
export const BREAKPOINT_2XL = 1536;

// Polling intervals (in milliseconds)
export const POLL_INTERVAL_MS = 5000; // Poll every 5 seconds
export const POLL_START_DELAY_MS = 2000; // Delay before starting to poll

// Development
export const DEV_SERVER_PORT = 3000;
