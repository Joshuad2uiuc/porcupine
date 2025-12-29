import { Navigate } from '@solidjs/router';
import { Show, onMount, createMemo } from 'solid-js';
import type { Component, JSX } from 'solid-js';

import { currentUser, isLoading, checkAuth, setIsLoadingState } from '../auth';
import { utils } from '../styles/tailwind-patterns';

interface RouteGuardProps {
  children: JSX.Element;
  fallback?: JSX.Element;
  requireAuth?: boolean;
  requiredRole?: 'USER' | 'MAINTAINER' | 'ADMIN';
  redirectTo?: string;
}

// Check if we're running on the client side
const isClient = () => typeof window !== 'undefined';

/**
 * Check if user has required role
 */
function hasRequiredRole(user: { role?: string }, requiredRole: string): boolean {
  if (!user.role) {
    return false;
  }

  // Role hierarchy: ADMIN > MAINTAINER > USER
  const roleLevel = {
    USER: 1,
    MAINTAINER: 2,
    ADMIN: 3
  };

  const userLevel = roleLevel[user.role as keyof typeof roleLevel] || 0;
  const requiredLevel = roleLevel[requiredRole as keyof typeof roleLevel] || 0;

  return userLevel >= requiredLevel;
}

/**
 * Route-level authentication guard using simple auth system
 */
export const RouteGuard: Component<RouteGuardProps> = (props) => {
  const requireAuth = createMemo(() => props.requireAuth ?? true);
  const redirectTo = createMemo(() => props.redirectTo ?? '/login');

  onMount(() => {
    // Only run auth check on client side
    if (isClient()) {
      if (requireAuth()) {
        checkAuth().catch(() => {
          // Error handled silently
        });
      } else {
        // If auth is not required, stop loading immediately
        setIsLoadingState(false);
      }
    }
  });

  // Loading state while auth is being determined
  const Loading = () => (
    <div class="flex justify-center items-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      <span class={`ml-4 ${utils.textSecondary}`}>Checking authentication...</span>
    </div>
  );

  return (
    <Show
      when={!isLoading()}
      fallback={props.fallback ?? <Loading />}
    >
      <Show
        when={!requireAuth() || currentUser()}
        fallback={<Navigate href={redirectTo()} />}
      >
        <Show
          when={!props.requiredRole || (() => {
            const user = currentUser();
            return user && hasRequiredRole(user, props.requiredRole);
          })()}
          fallback={<Navigate href="/forbidden" />}
        >
          {props.children}
        </Show>
      </Show>
    </Show>
  );
};

/**
 * Higher-order component for protecting routes
 */
export const withAuth = (Component: Component, options?: Omit<RouteGuardProps, 'children'>) => {
  return (props: Record<string, unknown>) => (
    <RouteGuard {...options}>
      <Component {...props} />
    </RouteGuard>
  );
};