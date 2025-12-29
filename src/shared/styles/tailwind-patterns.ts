/**
 * Tailwind CSS Pattern Library
 *
 * This file contains reusable Tailwind CSS patterns for consistent styling across the application.
 * Use these patterns instead of repeating the same Tailwind classes in multiple components.
 */

// Layout patterns (enhanced with common grid patterns)
export const layouts = {
  /** Main page container with responsive padding */
  pageContainer: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6",
  /** Content section container */
  sectionContainer: "mb-8",
  /** Centered container with max width */
  centeredContent: "max-w-3xl mx-auto",
  /** Flex container for page layout */
  flexColumn: "flex flex-col min-h-screen",
  /** Simple flex row with gap */
  flexRow: "flex items-center gap-4",
  /** Wide content container */
  wideContainer: "max-w-8xl mx-auto",

  // Common grid patterns (consolidated from audit findings)
  grids: {
    /** Standard 3-column responsive card grid */
    cards: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
    /** Two-column responsive grid */
    twoColumn: "grid md:grid-cols-2 gap-4",
    /** Four-column responsive grid (for stats) */
    fourColumn: "grid grid-cols-1 md:grid-cols-4 gap-4",
    /** Flexible responsive grid with larger gap */
    cardsLarge: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
    /** Single column with consistent gap */
    singleColumn: "grid grid-cols-1 gap-4",
    /** Auto-fit responsive grid */
    autoFit: "grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4",
  },

  // Container hierarchy for different content types
  containers: {
    /** Reading-optimized container (65ch) - base */
    reading: "max-w-reading mx-auto",
    /** Reading container with padding */
    readingWithPadding: "max-w-reading mx-auto px-4 py-6",
    /** Content display container (75ch) - base */
    content: "max-w-content mx-auto",
    /** Content container with padding */
    contentWithPadding: "max-w-content mx-auto px-4 py-6",
  },

  // Common flex patterns
  flex: {
    /** Center everything */
    center: "flex items-center justify-center",
    /** Space between with center alignment */
    spaceBetween: "flex items-center justify-between",
    /** Start alignment with gap */
    start: "flex items-start gap-4",
    /** Column with gap */
    column: "flex flex-col gap-4",
    /** Wrap with gap */
    wrap: "flex flex-wrap gap-2",
  },

  // Legacy - keeping for backwards compatibility (will be removed later)
  /** @deprecated Use layouts.grids.cardsLarge instead */
  cardGrid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6",
};

// Card patterns
export const cards = {
  /** Base card style with enhanced shadows */
  base: "bg-white dark:bg-gray-800 rounded-content border border-gray-200 dark:border-gray-700 shadow-content dark:shadow-dark-content overflow-hidden",
  /** Card with hover effect and enhanced shadows */
  interactive: "bg-white dark:bg-gray-800 rounded-content border border-gray-200 dark:border-gray-700 shadow-content hover:shadow-reading dark:shadow-dark-content transition-shadow duration-200 overflow-hidden animate-content-load",
  /** Content-specific card for articles */
  article: "bg-content-article dark:bg-gray-800 rounded-content shadow-content dark:shadow-dark-content",
  /** Content-specific card for books */
  book: "bg-content-book dark:bg-gray-800 rounded-content shadow-content dark:shadow-dark-content",
  /** Content-specific card for papers */
  paper: "bg-content-paper dark:bg-gray-800 rounded-content shadow-content dark:shadow-dark-content",
  /** General content card */
  content: "bg-white dark:bg-gray-800 rounded-content border border-gray-200 dark:border-gray-700 shadow-content dark:shadow-dark-content p-4",
  /** Floating card with enhanced shadow */
  floating: "bg-white dark:bg-gray-800 rounded-content shadow-floating dark:shadow-dark-content",
  /** Card header */
  header: "border-b border-gray-200 dark:border-gray-700",
  /** Card footer */
  footer: "border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900",

  // Common card styling utilities (using standardized grays)
  /** Card background with dark mode */
  background: "bg-white dark:bg-gray-800",
  /** Card border with dark mode */
  border: "border-gray-200 dark:border-gray-700",
};

// Typography patterns (consolidated by size with semantic names)
export const typography = {
  // Headings (consolidated by size)
  /** Extra large heading (3xl+) for heroes and main titles */
  heroTitle: "font-sans text-4xl md:text-5xl font-bold text-gray-900 dark:text-white",
  /** Large heading (3xl) for page titles */
  pageTitle: "font-sans text-3xl font-bold text-gray-900 dark:text-white",
  /** Medium-large heading (2xl) for major sections */
  majorHeading: "font-sans text-2xl font-bold text-gray-900 dark:text-white",
  /** Large heading variant (2xl) for list headings */
  headingLg: "font-sans text-2xl font-semibold text-gray-900 dark:text-white",
  /** Medium heading (xl) for sections */
  sectionTitle: "font-sans text-xl font-semibold text-gray-800 dark:text-gray-100",
  /** Small-medium heading (lg) for subsections and cards */
  subsectionTitle: "font-sans text-lg font-semibold text-gray-800 dark:text-gray-100",
  /** Small heading (lg medium) for cards and components */
  cardTitle: "font-sans text-lg font-medium text-gray-900 dark:text-white",

  // Body text (by size and weight)
  /** Standard body text */
  bodyText: "font-sans text-gray-600 dark:text-gray-300",
  /** Small body text */
  smallText: "font-sans text-sm text-gray-500 dark:text-gray-400",
  /** Extra small metadata */
  microText: "font-sans text-xs text-gray-500 dark:text-gray-400",

  // Special text styles
  /** Code text */
  codeText: "font-mono text-sm bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded",
  /** Link text with primary colors */
  link: "font-sans text-primary-600 dark:text-primary-400 hover:underline transition-colors",

  // Font weight utilities (for when you need just the weight)
  weights: {
    normal: "font-normal",
    medium: "font-medium",
    semibold: "font-semibold",
    bold: "font-bold",
  },

  // Text size utilities (for when you need just the size)
  sizes: {
    xs: "text-xs",
    sm: "font-sans text-sm text-gray-500 dark:text-gray-400",
    base: "text-base",
    lg: "text-lg",
    xl: "text-xl",
    "2xl": "text-2xl",
    "3xl": "text-3xl",
  },

  /** Rich content typography with consistent sizing */
  prose: {
    sm: "prose prose-sm prose-gray dark:prose-invert font-sans",
    base: "prose prose-gray dark:prose-invert font-sans",
    lg: "prose prose-lg prose-gray dark:prose-invert font-sans",
    reading: "prose prose-gray dark:prose-invert font-sans max-w-reading",
    content: "prose prose-lg prose-gray dark:prose-invert font-sans max-w-content",
  },
};

// Form element patterns (consolidated and simplified)
export const forms = {
  /** Complete input with all styling (use spacing.formInput for just padding) */
  inputBase: "w-full border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600",
  /** Enhanced input focus with primary color */
  inputFocus: "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500",
  /** Input error state with semantic colors */
  inputError: "border-semantic-error-300 focus:border-semantic-error-500 focus:ring-semantic-error-500 text-red-700 dark:border-semantic-error-600 dark:text-semantic-error-400",
  /** Input success state with semantic colors */
  inputSuccess: "border-semantic-success-300 focus:border-semantic-success-500 focus:ring-semantic-success-500 text-green-700 dark:border-semantic-success-600 dark:text-semantic-success-400",
  /** Enhanced input disabled */
  inputDisabled: "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-gray-800",
  /** Enhanced form label */
  inputLabel: "block font-medium text-gray-700 dark:text-gray-300 mb-1",
  /** Enhanced error message with semantic colors */
  inputErrorMessage: "text-red-600 dark:text-semantic-error-400 mt-1",
  /** Enhanced success message with semantic colors */
  inputSuccessMessage: "text-green-600 dark:text-semantic-success-400 mt-1",
  /** Enhanced helper text */
  inputHelper: "text-gray-500 dark:text-gray-400 mt-1",
  /** Form group wrapper */
  formGroup: "mb-4",
  /** Error text variant */
  errorText: "text-sm text-red-600 dark:text-semantic-error-400",
  /** Success text variant */
  successText: "text-sm text-green-600 dark:text-semantic-success-400",
  /** Success background */
  successBg: "bg-semantic-success-50 dark:bg-semantic-success-700/20",
  /** Error background */
  errorBg: "bg-semantic-error-50 dark:bg-semantic-error-700/20",
  /** Form label (alias for inputLabel) */
  label: "block font-medium text-gray-700 dark:text-gray-300 mb-1",

  // Form controls (using forms plugin)
  /** Checkbox using forms plugin */
  checkbox: "form-checkbox text-primary-600 dark:text-primary-400 rounded focus:ring-primary-500",
  /** Radio button using forms plugin */
  radio: "form-radio text-primary-600 dark:text-primary-400 focus:ring-primary-500",
  /** Select dropdown using forms plugin */
  select: "form-select rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500",
  /** Multi-select using forms plugin */
  multiselect: "form-multiselect rounded-md border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500",
};

// Button patterns (consolidated from buttons + buttons)
export const buttons = {
  /** Button base with enhanced transitions */
  base: "inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed",
  /** Primary button with primary color */
  primary: "bg-primary-600 hover:bg-primary-700 text-white dark:bg-primary-600 dark:hover:bg-primary-700",
  /** Secondary button with dark mode */
  secondary: "bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600",
  /** Text button */
  text: "bg-transparent hover:bg-gray-100 text-gray-700 dark:text-gray-200 dark:hover:bg-gray-800",
  /** Icon button */
  icon: "bg-transparent hover:bg-gray-100 text-gray-700 rounded-full p-2 dark:text-gray-200 dark:hover:bg-gray-800",
  /** Outline button with primary color */
  outline: "bg-transparent border border-primary-300 hover:bg-primary-50 text-primary-700 dark:border-primary-600 dark:text-primary-400 dark:hover:bg-primary-900/20",
  /** Ghost button with dark mode */
  ghost: "bg-transparent hover:bg-gray-100 text-gray-600 dark:text-gray-400 dark:hover:bg-gray-800",
  /** Danger button with semantic colors */
  danger: "bg-semantic-error-600 hover:bg-semantic-error-700 text-white dark:bg-semantic-error-600 dark:hover:bg-semantic-error-700",
  /** Success button with semantic colors */
  success: "bg-semantic-success-600 hover:bg-semantic-success-700 text-white dark:bg-semantic-success-600 dark:hover:bg-semantic-success-700",
  /** Warning button with semantic colors */
  warning: "bg-semantic-warning-600 hover:bg-semantic-warning-700 text-white dark:bg-semantic-warning-600 dark:hover:bg-semantic-warning-700",
  /** Small size */
  sm: "px-3 py-1.5 text-xs rounded-lg",
  /** Medium size */
  md: "px-4 py-2 h-10 text-sm rounded-lg",
  /** Large size */
  lg: "px-5 py-2.5 h-12 text-base rounded-lg",

  // Content action buttons (moved from enhanced-patterns)
  contentActions: {
    /** Base action button for content items */
    base: "transition-all duration-200 hover:scale-110 p-1 w-6 h-6 rounded text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white",
    /** Action button container */
    container: "flex items-center justify-end gap-2",
    /** Loading state for action buttons */
    loading: "cursor-wait",
    /** Success state (active/selected) */
    active: "text-red-500",
    /** Disabled state */
    disabled: "opacity-50 cursor-not-allowed",
  },
};

// Navigation patterns
export const navigation = {
  /** Navigation item */
  item: "flex items-center gap-3 px-4 py-2 rounded-lg transition-colors duration-150",
  /** Active navigation item - force regeneration */
  activeItem: "bg-primary-500 text-white hover:bg-primary-600",
  /** Inactive navigation item with dark mode support */
  inactiveItem: "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700",
  /** Border for navigation sections */
  border: "border-gray-200 dark:border-gray-600",
};

// Status/feedback patterns with semantic colors
export const status = {
  /** Success state with semantic colors */
  success: "bg-semantic-success-50 text-green-700 dark:bg-semantic-success-700/20 dark:text-green-500",
  /** Error state with semantic colors */
  error: "bg-semantic-error-50 text-red-700 dark:bg-semantic-error-700/20 dark:text-red-500",
  /** Warning state with semantic colors */
  warning: "bg-semantic-warning-50 text-semantic-warning-700 dark:bg-semantic-warning-700/20 dark:text-yellow-500",
  /** Info state with primary colors */
  info: "bg-primary-50 text-primary-700 dark:bg-primary-700/20 dark:text-primary-400",
  /** Neutral state */
  neutral: "bg-gray-50 text-gray-700 dark:bg-gray-700/20 dark:text-gray-400",
  /** Badge/tag */
  badge: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
  /** Success badge */
  successBadge: "bg-semantic-success-50 text-green-700 border border-semantic-success-200 dark:bg-semantic-success-700/20 dark:text-semantic-success-400 dark:border-semantic-success-600",
  /** Error badge */
  errorBadge: "bg-semantic-error-50 text-red-700 border border-semantic-error-200 dark:bg-semantic-error-700/20 dark:text-semantic-error-400 dark:border-semantic-error-600",
  /** Warning badge */
  warningBadge: "bg-semantic-warning-50 text-semantic-warning-700 border border-semantic-warning-200 dark:bg-semantic-warning-700/20 dark:text-semantic-warning-400 dark:border-semantic-warning-600",

  // Loading states (moved from enhanced-patterns)
  loading: {
    /** Standard spinner */
    spinner: "animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600",
    /** Small spinner for buttons */
    spinnerSmall: "animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full",
    /** Extra small spinner for icons */
    spinnerXs: "animate-spin h-3.5 w-3.5 border-2 border-current border-t-transparent rounded-full",
    /** Skeleton loading */
    skeleton: "animate-pulse bg-gray-200 dark:bg-gray-700 rounded",
    /** Loading overlay */
    overlay: "absolute inset-0 bg-white/80 dark:bg-gray-800/80 flex items-center justify-center z-10",
  },
  /** Error text color */
  errorText: "text-red-600 dark:text-semantic-error-400"
};

// Utility patterns (includes common dark mode utilities)
export const utils = {
  /** Full height container */
  fullHeight: "min-h-screen",
  /** Subtle hover effect */
  hoverEffect: "transition-all duration-200 hover:opacity-80",
  /** Screen reader only text */
  srOnly: "sr-only",
  /** Hide element */
  hidden: "hidden",
  /** Truncate text with ellipsis */
  truncate: "truncate",
  /** Disable user selection */
  noSelect: "select-none",

  // Standardized gray text colors (consolidated from hardcoded usage)
  /** Primary text with dark mode */
  textPrimary: "text-gray-900 dark:text-white",
  /** Secondary text with dark mode */
  textSecondary: "text-gray-600 dark:text-gray-300",
  /** Tertiary text with dark mode */
  textTertiary: "text-gray-500 dark:text-gray-400",
  /** Quaternary text for icons and separators */
  textQuaternary: "text-gray-400 dark:text-gray-500",
  /** Muted text for placeholders and disabled states */
  textMuted: "text-gray-400 dark:text-gray-600",

  // Standardized gray backgrounds (consolidated from hardcoded usage)
  /** Page background with dark mode */
  pageBackground: "bg-gray-50 dark:bg-gray-900",
  /** Card/container background */
  surfaceBackground: "bg-white dark:bg-gray-800",
  /** Subtle background for sections */
  subtleBackground: "bg-gray-50 dark:bg-gray-900",
  /** Light accent background */
  accentBackground: "bg-gray-100 dark:bg-gray-800",
  /** Hover background with dark mode */
  hoverBackground: "hover:bg-gray-100 dark:hover:bg-gray-800",
  /** Active/pressed background */
  pressedBackground: "bg-gray-200 dark:bg-gray-700",

  // Standardized gray borders (consolidated from hardcoded usage)
  /** Standard border color */
  border: "border-gray-200 dark:border-gray-700",
  /** Light border for subtle separation */
  borderLight: "border-gray-100 dark:border-gray-800",
  /** Strong border for emphasis */
  borderStrong: "border-gray-300 dark:border-gray-600",
  /** Hover border states */
  borderHover: "hover:border-gray-300 dark:hover:border-gray-600",

  // Focus states
  /** Focus state with primary color */
  focus: "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500",

  // Visibility utilities
  /** Show in light mode only */
  lightModeOnly: "block dark:!hidden",
  /** Show in dark mode only */
  darkModeOnly: "hidden dark:!block",
};

// Spacing patterns (enhanced with common combinations)
export const spacing = {
  /** Extra small spacing */
  xs: "gap-1 p-1",
  /** Small spacing */
  sm: "gap-2 p-2",
  /** Medium spacing */
  md: "gap-4 p-4",
  /** Large spacing */
  lg: "gap-6 p-6",
  /** Extra large spacing */
  xl: "gap-8 p-8",

  // Common padding combinations
  /** Form input padding (most common) */
  formInput: "px-3 py-2",
  /** Small tag padding */
  tag: "px-2 py-1",
  /** Card content padding */
  cardContent: "p-4",
  /** Card header/footer padding */
  cardSection: "px-4 py-3",
  /** Page section padding */
  section: "py-6",
  /** Large section padding */
  sectionLarge: "py-8",

  // Common spacing combinations
  /** Vertical section spacing */
  verticalSections: "space-y-6",
  /** Tight vertical spacing */
  verticalTight: "space-y-4",
  /** Loose vertical spacing */
  verticalLoose: "space-y-8",
  /** Small element spacing */
  elementsSmall: "space-y-2",
  /** Medium element spacing */
  elementsMedium: "space-y-4",

  // Individual spacing (kept for flexibility)
  /** Padding only variants */
  paddingXs: "p-1",
  paddingSm: "p-2",
  paddingMd: "p-4",
  paddingLg: "p-6",
  paddingXl: "p-8",
  /** Gap only variants */
  gapXs: "gap-1",
  gapSm: "gap-2",
  gapMd: "gap-4",
  gapLg: "gap-6",
  gapXl: "gap-8",
};

// Animation patterns with reading-focused animations
export const animations = {
  /** Fade in animation */
  fadeIn: "animate-fade-in",
  /** Slide up animation */
  slideUp: "animate-slide-up",
  /** Scale in animation */
  scaleIn: "animate-scale-in",
  /** Content loading animation */
  contentLoad: "animate-content-load",
  /** Bookmark save animation */
  bookmarkSave: "animate-bookmark-save",
  /** Queue add animation */
  queueAdd: "animate-queue-add",
  /** Reading progress animation */
  readingProgress: "animate-reading-progress",
  /** Color transition */
  colorTransition: "transition-colors duration-150 ease-in-out",
  /** All transition */
  allTransition: "transition-all duration-200 ease-in-out",
  /** Fast transition */
  fastTransition: "transition-all duration-150 ease-in-out",
  /** Slow transition */
  slowTransition: "transition-all duration-300 ease-in-out",
  /** Loading states */
  loading: {
    spinner: "animate-spin",
    spinnerSmall: "animate-spin h-4 w-4",
    spinnerXs: "animate-spin h-3 w-3",
    skeleton: "animate-pulse bg-gray-200 dark:bg-gray-700",
    overlay: "animate-in fade-in duration-200"
  }
};

// Shadow patterns with enhanced content shadows
export const shadows = {
  /** Small shadow with dark mode */
  sm: "shadow-sm dark:shadow-gray-900/20",
  /** Medium shadow with dark mode */
  md: "shadow-md dark:shadow-gray-900/25",
  /** Large shadow with dark mode */
  lg: "shadow-lg dark:shadow-gray-900/30",
  /** Extra large shadow with dark mode */
  xl: "shadow-xl dark:shadow-gray-900/35",
  /** Content card shadow */
  content: "shadow-content dark:shadow-dark-content",
  /** Reading-focused shadow */
  reading: "shadow-reading dark:shadow-dark-content",
  /** Floating element shadow */
  floating: "shadow-floating dark:shadow-dark-content",
  /** Dark content shadow */
  darkContent: "shadow-dark-content",
  /** No shadow */
  none: "shadow-none",
};

// Reading-focused utility patterns
export const reading = {
  /** Reading typography with optimal line length */
  typography: "prose prose-gray dark:prose-invert font-sans max-w-reading",
  /** Article typography for longer content */
  article: "prose prose-lg prose-gray dark:prose-invert font-sans max-w-content",
  /** Description typography for short content */
  description: "prose prose-sm prose-gray dark:prose-invert font-sans",
  /** Content card optimized for reading */
  contentCard: "bg-white dark:bg-gray-800 rounded-content shadow-content dark:shadow-dark-content p-6 animate-content-load",
  /** Reading progress bar */
  progressBar: "h-1 bg-primary-600 animate-reading-progress transition-all duration-300",
};

// Content type patterns
export const contentTypes = {
  /** Article-specific styling */
  article: "bg-content-article dark:bg-gray-800 border-l-4 border-primary-500",
  /** Book-specific styling */
  book: "bg-content-book dark:bg-gray-800 border-l-4 border-semantic-success-500",
  /** Paper-specific styling */
  paper: "bg-content-paper dark:bg-gray-800 border-l-4 border-semantic-warning-500",
};

// Text truncation patterns using line-clamp
export const textTruncation = {
  /** Title truncation (2 lines) */
  title: "line-clamp-2 font-medium leading-tight",
  /** Description truncation (3 lines) */
  description: "line-clamp-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed",
  /** Excerpt truncation (4 lines) */
  excerpt: "line-clamp-4 leading-relaxed",
  /** Single line truncation */
  single: "line-clamp-1 truncate",
  /** Long description (6 lines) */
  longDescription: "line-clamp-6 leading-relaxed",
};

// Aspect ratio patterns for media content
export const aspectRatios = {
  /** Book cover aspect ratio (3:4) */
  bookCover: "aspect-[3/4]",
  /** Article card aspect ratio (16:9) */
  articleCard: "aspect-[16/9]",
  /** Square card aspect ratio */
  squareCard: "aspect-square",
  /** Video embed aspect ratio */
  videoEmbed: "aspect-video",
  /** Hero image aspect ratio (21:9) */
  heroImage: "aspect-[21/9]",

};

// Export a default object with all patterns (consolidated and cleaned)
const tailwindPatterns = {
  layouts,
  cards,
  typography,
  forms,
  buttons,
  navigation,
  status,
  utils,
  spacing,
  animations,
  shadows,
  reading,
  contentTypes,
  textTruncation,
  aspectRatios,
};

export default tailwindPatterns;

// Convenient grouped exports for easier imports
export const layout = layouts;
export const text = typography;
export const form = forms;
export const button = buttons;
export const nav = navigation;
