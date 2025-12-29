/**
 * Server-Safe Authentication with HTTP-only Cookies
 *
 * This module provides a single source of truth for authentication
 * using SolidJS resources and server-side session validation.
 *
 * Fully SSR-compatible version that only creates resources on the client side.
 */

import type { User } from '@prisma/client';
import { createSignal } from 'solid-js';

import type { Result } from './types/utility';

// Constants for access tracking
const SIGNAL_ACCESS_LOG_THRESHOLD = 50;

// Check if we're running on the client side
const isClient = () => typeof window !== 'undefined';

// Auth state signal for triggering refetches
const [authTrigger, setAuthTrigger] = createSignal(0);

// Current user state for components
const [currentUserState, setCurrentUserState] = createSignal<User | null>(null);
const [isLoadingState, setIsLoadingState] = createSignal(true); // Start as loading to prevent premature redirects

// Debug: Track signal access count
let currentUserAccessCount = 0;
let isLoadingAccessCount = 0;

// Prevent recursive checkAuth calls
let isCheckingAuth = false;

// Fetch current user function (can be used independently)
const fetchCurrentUser = async(): Promise<User | null> => {
  const response = await fetch('/api/auth/current', {
    credentials: 'include', // Send HTTP-only cookies
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const user = data.user;

  if (!user) {
    return null;
  }

  return user;
};

/**
 * Export the fetchCurrentUser function for use in components
 */
export { fetchCurrentUser };

/**
 * Get auth trigger signal - components can use this to trigger refetches
 */
export const getAuthTrigger = () => authTrigger;

/**
 * SSR-safe auth utility functions
 * These should be used in components that create their own resources
 */
export const isClientSide = () => isClient();

/**
 * Current user and loading state for components
 */
export const currentUser = () => {
  currentUserAccessCount += 1;
  const user = currentUserState();

  // Log excessive access that might indicate infinite loops
  if (currentUserAccessCount % SIGNAL_ACCESS_LOG_THRESHOLD === 0) {
    // Could add console.warn here if needed
  }

  return user;
};

export const isLoading = () => {
  isLoadingAccessCount += 1;
  const loading = isLoadingState();

  // Log excessive access that might indicate infinite loops
  if (isLoadingAccessCount % SIGNAL_ACCESS_LOG_THRESHOLD === 0) {
    // Could add console.warn here if needed
  }

  return loading;
};

export { setIsLoadingState };

/**
 * Simple auth check - returns promise (for use in components)
 */
export const checkAuth = async(): Promise<User | null> => {
  if (!isClient()) {
    return null;
  }

  // Prevent recursive calls
  if (isCheckingAuth) {
    return currentUserState();
  }

  isCheckingAuth = true;


  setIsLoadingState(true);
  const user = await fetchCurrentUser();
  setCurrentUserState(user);
  setIsLoadingState(false);
  isCheckingAuth = false;
  return user;
};

/**
 * Force refresh the auth state (e.g., after login/logout)
 * This updates the trigger signal that components can watch
 */
export const refreshAuth = () => {
  // Only trigger refresh on the client side
  if (!isClient()) {
    return;
  }

  setAuthTrigger(Date.now());
};

/**
 * Internal login function that returns a Result type
 */
const _loginWithResult = async(email: string, password: string): Promise<Result<User>> => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  }).catch((error) => {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('An unexpected error occurred during login')
    } as Result<User>;
  });

  if (!('ok' in response)) {
    return response;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Login failed' }));
    return {
      success: false,
      error: new Error(errorData.error ?? 'Login failed')
    };
  }

  const data = await response.json().catch(() => ({
    success: false,
    error: new Error('Failed to parse response')
  }));

  if ('error' in data && 'success' in data && !data.success) {
    return data as Result<User>;
  }

  if ('success' in data && !data.success) {
    return {
      success: false,
      error: new Error(data.error ?? 'Login failed')
    };
  }

  const user = data.user;

  if (!user) {
    return {
      success: false,
      error: new Error('Invalid response from login')
    };
  }

  // Update current user state immediately and force auth check
  setCurrentUserState(user);
  setIsLoadingState(false);
  // Don't call refreshAuth() immediately to prevent race conditions during navigation
  // The auth state is already up-to-date from the login response
  setAuthTrigger(prev => prev + 1);

  return {
    success: true,
    data: user
  };
};

/**
 * Login function that returns a Result type for better error handling
 */
export const login = async(email: string, password: string): Promise<Result<User>> => {
  return _loginWithResult(email, password);
};

/**
 * Login function that returns a Result type for better error handling
 */
export const loginWithResult = _loginWithResult;

/**
 * Internal register function that returns a Result type
 */
const _registerWithResult = async(
  email: string,
  password: string,
  name: string,
  handle: string
): Promise<Result<User>> => {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, name, handle }),
  }).catch((error) => {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('An unexpected error occurred during registration')
    } as Result<User>;
  });

  if (!('ok' in response)) {
    return response;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Registration failed' }));
    return {
      success: false,
      error: new Error(errorData.error ?? 'Registration failed')
    };
  }

  const data = await response.json().catch(() => ({
    success: false,
    error: new Error('Failed to parse response')
  }));

  if ('error' in data && 'success' in data && !data.success) {
    return data as Result<User>;
  }

  if ('success' in data && !data.success) {
    return {
      success: false,
      error: new Error(data.error ?? 'Registration failed')
    };
  }

  const user = data.user;

  if (!user) {
    return {
      success: false,
      error: new Error('Invalid response from registration')
    };
  }

  // Update current user state immediately and force auth check
  setCurrentUserState(user);
  setIsLoadingState(false);
  // Don't call refreshAuth() immediately to prevent race conditions during navigation
  // The auth state is already up-to-date from the registration response
  setAuthTrigger(prev => prev + 1);

  return {
    success: true,
    data: user
  };
};

/**
 * Register function that returns a Result type for better error handling
 */
export const register = async(email: string, password: string, name: string, handle: string): Promise<Result<User>> => {
  return _registerWithResult(email, password, name, handle);
};

/**
 * Register function that returns a Result type for better error handling
 */
export const registerWithResult = _registerWithResult;

/**
 * Logout function that calls the API and clears auth state
 */
export const logout = async(): Promise<void> => {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Clear current user state and refresh auth state
  setCurrentUserState(null);
  refreshAuth();

  // Set a flag to redirect after auth state is cleared
  // Components should watch for this and handle navigation
  if (typeof window !== 'undefined') {
    // Use a custom event to signal logout for components to handle navigation
    window.dispatchEvent(new CustomEvent('auth:logout'));
  }
};

/**
 * Internal sendMagicLink function that returns a Result type
 */
const _sendMagicLinkWithResult = async(
  email: string
): Promise<Result<{ success: boolean; message: string; previewUrl?: string }>> => {
  const response = await fetch('/api/auth/magic-link', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  }).catch((error) => {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('An unexpected error occurred while sending magic link')
    } as Result<{ success: boolean; message: string; previewUrl?: string }>;
  });

  if (!('ok' in response)) {
    return response;
  }

  const data = await response.json().catch(() => ({ error: 'Failed to parse response' }));

  if ('success' in data && !data.success) {
    return {
      success: false,
      error: new Error(data.error ?? 'Failed to send magic link')
    };
  }

  if (!response.ok) {
    return {
      success: false,
      error: new Error(data.error ?? 'Failed to send magic link')
    };
  }

  return {
    success: true,
    data
  };
};

/**
 * Send magic link for passwordless authentication
 * Throws errors for backward compatibility with existing code
 */
export const sendMagicLink = async(
  email: string
): Promise<Result<{ success: boolean; message: string; previewUrl?: string }>> => {
  return _sendMagicLinkWithResult(email);
};

/**
 * Send magic link function that returns a Result type for better error handling
 */
export const sendMagicLinkWithResult = _sendMagicLinkWithResult;
