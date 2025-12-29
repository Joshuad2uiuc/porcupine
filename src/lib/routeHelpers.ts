/**
 * Route Helper Utilities
 *
 * Route classification and URL parsing utilities for middleware
 */

// Define routes that don't require authentication
const PUBLIC_ROUTES = [
  // Auth endpoints
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/current', // Auth validation endpoint - handles its own session checking
  '/api/auth/logout', // Logout should work regardless of session state
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/magic-link',
  '/api/auth/change-password',

  // Public utility endpoints
  '/api/bootstrap',
  '/api/admin/bootstrap', // Admin bootstrap endpoint
  '/api/extract-metadata',
  '/api/stats',
  '/api/test-email',
  '/api/domains/check-type',
  '/api/health/redis', // Health check endpoint for load balancer
];

/**
 * Check if a route requires authentication
 */
export const isPublicRoute = (pathname: string): boolean => {
  // Check exact matches first
  if (PUBLIC_ROUTES.includes(pathname)) {
    return true;
  }

  // Check dynamic routes (e.g., /api/auth/magic-link/token, /api/auth/reset-password/token)
  if (pathname.startsWith('/api/auth/magic-link/')) {
    return true;
  }

  if (pathname.startsWith('/api/auth/reset-password/')) {
    return true;
  }

  return false;
};

/**
 * Check if a route is an API route
 */
export const isApiRoute = (pathname: string): boolean => {
  return pathname.startsWith('/api/');
};

/**
 * Check if a route is a static asset
 */
export const isStaticAsset = (pathname: string): boolean => {
  if (pathname.includes('.')) {
    return true;
  }

  if (pathname.startsWith('/assets/')) {
    return true;
  }

  if (pathname.startsWith('/public/')) {
    return true;
  }

  if (pathname.startsWith('/favicon')) {
    return true;
  }

  return false;
};

/**
 * Check if a route is an SSR (Server-Side Rendered) route
 */
export const isSSRRoute = (pathname: string): boolean => {
  return !isApiRoute(pathname) && !isStaticAsset(pathname);
};

/**
 * Get route type for logging and analytics
 */
export const getRouteType = (pathname: string): 'api' | 'ssr' | 'static' | 'public-api' | 'protected-api' => {
  if (isStaticAsset(pathname)) {
    return 'static';
  }

  if (isSSRRoute(pathname)) {
    return 'ssr';
  }

  if (isApiRoute(pathname)) {
    return isPublicRoute(pathname) ? 'public-api' : 'protected-api';
  }

  return 'api'; // fallback
};

/**
 * Extract route parameters from pathname
 */
export const extractRouteParams = (pathname: string): Record<string, string> => {
  const params: Record<string, string> = {};

  // Extract common dynamic segments
  const matches = pathname.match(/\/\[([^\]]+)]/g);
  if (matches) {
    matches.forEach(match => {
      const paramName = match.slice(2, -1); // Remove /[ and ]
      // Validate parameter name to prevent object injection
      if (paramName && /^[A-Z_a-z]\w*$/.test(paramName)) {
        // Use Object.defineProperty to safely set the property
        Object.defineProperty(params, paramName, {
          value: 'dynamic',
          writable: true,
          enumerable: true,
          configurable: true
        });
      }
    });
  }

  return params;
};

/**
 * Normalize pathname for consistent processing
 */
export const normalizePathname = (pathname: string): string => {
  // Remove trailing slash unless it's the root
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }

  return pathname;
};

/**
 * Check if route should bypass all middleware
 */
export const shouldBypassMiddleware = (pathname: string): boolean => {
  if (isStaticAsset(pathname)) {
    return true;
  }

  if (isSSRRoute(pathname)) {
    return true;
  }

  if (pathname.startsWith('/_')) {
    return true;
  }

  return false;
};

/**
 * Get public routes list (for debugging/admin purposes)
 */
export const getPublicRoutes = (): readonly string[] => {
  return PUBLIC_ROUTES;
};

/**
 * Add a route to the public routes list (for dynamic configuration)
 */
export const addPublicRoute = (route: string): void => {
  if (!PUBLIC_ROUTES.includes(route)) {
    PUBLIC_ROUTES.push(route);
  }
};

/**
 * Remove a route from the public routes list (for dynamic configuration)
 */
export const removePublicRoute = (route: string): void => {
  const index = PUBLIC_ROUTES.indexOf(route);
  if (index > -1) {
    PUBLIC_ROUTES.splice(index, 1);
  }
};

// ============================================================================
// FRONTEND PAGE ROUTE CONFIGURATION (consolidated from shared/config/routes.ts)
// ============================================================================

// Routes that don't require authentication (frontend pages only)
export const PUBLIC_PAGE_ROUTES = [
  // Landing and info pages
  '/landing',
  '/restricted',
  '/forbidden',

  // Auth pages
  '/login',
  '/register',
  '/auth/forgot-password',

  // Magic link and password reset flows (dynamic paths)
  '/auth/magic-link',
  '/auth/reset-password',

  // Dev utilities (when enabled)
  '/dev',
] as const;

// Routes that should not use the main layout (header/navigation)
export const LAYOUT_EXCLUDED_ROUTES = [
  // Public routes typically don't need the main layout
  ...PUBLIC_PAGE_ROUTES,

  // Onboarding flow - user is still setting up their account
  '/onboarding',
] as const;

/**
 * Check if a frontend page route requires authentication
 * Note: This is separate from API route authentication handled by middleware
 */
export function isPublicPageRoute(pathname: string): boolean {
  // Direct matches - use type-safe includes check
  if ((PUBLIC_PAGE_ROUTES as readonly string[]).includes(pathname)) {
    return true;
  }

  // Dynamic path matches
  if (pathname.startsWith('/auth/magic-link/') ||
      pathname.startsWith('/auth/reset-password/')) {
    return true;
  }

  // Dev routes (check for exact /dev or /dev/*)
  if (pathname === '/dev' || pathname.startsWith('/dev/')) {
    return true;
  }

  return false;
}

/**
 * Check if a route should exclude the main layout
 */
export function shouldExcludeFromMainLayout(pathname: string): boolean {
  // Direct matches - use type-safe includes check
  if ((LAYOUT_EXCLUDED_ROUTES as readonly string[]).includes(pathname)) {
    return true;
  }

  // Dynamic path matches
  if (pathname.startsWith('/auth/magic-link/') ||
      pathname.startsWith('/auth/reset-password/')) {
    return true;
  }

  // Dev email preview routes
  if (pathname.startsWith('/dev/email-preview/')) {
    return true;
  }

  return false;
}

/**
 * Get route configuration for debugging
 */
export function getRouteConfig() {
  return {
    // API routes (backend)
    publicApiRoutes: PUBLIC_ROUTES,

    // Frontend routes
    publicPageRoutes: PUBLIC_PAGE_ROUTES,
    layoutExcludedRoutes: LAYOUT_EXCLUDED_ROUTES,
  };
}
