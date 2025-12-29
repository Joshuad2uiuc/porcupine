/**
 * Common DOM selectors for E2E tests
 *
 * These selectors are based on the actual form structure in:
 * - src/features/auth/LoginForm.tsx
 * - src/features/auth/SignupForm.tsx
 * - src/shared/components/AuthForm.tsx
 *
 * The forms use HydrationSafeInput with id/name attributes matching field IDs.
 */

/**
 * Auth form selectors - based on AuthForm component structure
 */
export const auth = {
  // Login form fields (id attributes from createLoginFields)
  loginEmail: '#email',
  loginPassword: '#password',
  loginSubmit: 'button[type="submit"]',

  // Registration form fields (id attributes from createSignupFields)
  registerName: '#name',
  registerHandle: '#handle',
  registerEmail: '#email',
  registerPassword: '#password',
  registerConfirmPassword: '#confirmPassword',
  registerSubmit: 'button[type="submit"]',

  // Common auth form elements
  // Error message wrapper div has bg-semantic-error-50 class, contains p with error text (text-semantic-error-600)
  // Note: The actual error text uses text-semantic-error-600 class
  errorMessage: 'p.text-semantic-error-600, .text-semantic-error-600, [class*="text-semantic-error-"]',
  successMessage: '.bg-semantic-success-50, [class*="bg-semantic-success"], .text-semantic-success-600, [class*="text-semantic-success-"]',
  formTitle: 'h2.text-center',
  // Switch link is the anchor to toggle between login/register
  // It's an anchor tag inside a paragraph with font-medium class
  switchButton: 'p.text-center a.font-medium',

  // Magic link elements
  magicLinkButton: 'button:has-text("Magic Link")',
  rememberMeCheckbox: '#remember-me',
  forgotPasswordLink: 'a[href="/auth/forgot-password"]',

  // Loading state
  loadingButton: 'button[disabled]:has-text("Loading")',
  submitButton: 'button[type="submit"]',
};

/**
 * Navigation selectors - based on layout components
 */
export const navigation = {
  // Header elements
  header: 'header',
  logo: 'a[href="/"]',

  // Sidebar navigation (SettingsNavLinks)
  profileLink: 'a[href="/profile"]',
  settingsLink: 'a[href="/settings"]',
  logoutButton: 'button:has-text("Log out")',

  // Main navigation links (MainNavLinks)
  homeLink: 'a[href="/"]',
  libraryLink: 'a[href="/library"]',
  queuesLink: 'a[href="/queue"]',
  listsLink: 'a[href="/lists"]',
  feedLink: 'a[href="/feed"]',

  // Mobile menu
  menuButton: 'button[aria-label*="menu"]',
  sidebar: '[class*="sidebar"]',
};

/**
 * Common page selectors
 */
export const page = {
  // Page structure
  main: 'main',
  pageContainer: '.min-h-screen',

  // Common messages
  errorAlert: '.bg-semantic-error-50',
  successAlert: '.bg-semantic-success-50',
  warningAlert: '.bg-semantic-warning-50',

  // Loading states
  loadingSpinner: '.animate-spin',
  loadingText: 'text=Loading',
};

/**
 * URLs for navigation
 */
export const urls = {
  // Auth routes
  login: '/login',
  register: '/register',
  forgotPassword: '/auth/forgot-password',

  // Public routes
  landing: '/landing',

  // Protected routes (require authentication)
  home: '/',
  library: '/library',
  queues: '/queues',
  lists: '/lists',
  feed: '/feed',
  profile: '/profile',
  settings: '/settings',
};

/**
 * Text content patterns for assertions
 */
export const text = {
  // Auth form titles
  loginTitle: 'Sign in to your account',
  registerTitle: 'Create your account',

  // Auth form buttons
  loginButton: 'Sign in',
  registerButton: 'Create account',

  // Switch prompts
  switchToRegister: "Don't have an account?",
  switchToLogin: 'Already have an account?',

  // Success messages
  loginSuccess: 'Login successful',
  registrationSuccess: 'successfully',

  // Error messages
  invalidCredentials: 'Invalid email or password',
  emailRequired: 'Email is required',
  passwordRequired: 'Password is required',
  invalidEmail: 'valid email',
};
