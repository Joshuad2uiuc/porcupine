/**
 * Simple Authentication Wrapper for Protected Routes
 *
 * Uses the shared auth resource for server-side session validation
 */

import { Navigate } from '@solidjs/router';
import { Show, onMount, createMemo } from 'solid-js';
import type { Component, JSX } from 'solid-js';

import { currentUser, isLoading, checkAuth, setIsLoadingState } from '../auth';
import { utils } from '../styles/tailwind-patterns';

interface AuthWrapperProps {
  children: JSX.Element;
  fallback?: JSX.Element;
  requireAuth?: boolean;
  requiredRole?: 'USER' | 'MAINTAINER' | 'ADMIN';
  redirectTo?: string;
}

/**
 * Simple loading spinner component
 */
const LoadingSpinner = () => (
  <div class={`flex justify-center items-center min-h-screen ${utils.pageBackground}`}>
    <div class="flex flex-col items-center space-y-4">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      <span class={`text-sm ${utils.textSecondary}`}>
        Checking authentication...
      </span>
    </div>
  </div>
);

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
 * Simple authentication wrapper using server-side validation
 */
export const AuthWrapper: Component<AuthWrapperProps> = (props) => {
  // Use createMemo to ensure reactivity
  const requireAuth = createMemo(() => props.requireAuth ?? true);
  const redirectTo = createMemo(() => props.redirectTo ?? '/login');


  // Track if we've already called checkAuth to prevent infinite loops
  let hasCalledCheckAuth = false;

  // Initialize auth on mount
  onMount(() => {
    if (requireAuth() && !hasCalledCheckAuth && !currentUser()) {
      hasCalledCheckAuth = true;
      checkAuth().catch(() => {
        // Handle auth check errors silently
      });
    } else if (!requireAuth() || currentUser()) {
      // If auth is not required or we already have a user, stop loading immediately
      setIsLoadingState(false);
    }
  });

  return (
    <Show
      when={!isLoading()}
      fallback={props.fallback ?? <LoadingSpinner />}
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
export const withAuth = (
  Component: Component,
  options?: Omit<AuthWrapperProps, 'children'>
) => {
  return (props: Record<string, unknown>) => (
    <AuthWrapper {...options}>
      <Component {...props} />
    </AuthWrapper>
  );
};
