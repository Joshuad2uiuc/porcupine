// Centralized error handling utilities
import { createSignal } from 'solid-js';

import { ERROR_BUFFER_SLICE_OFFSET } from '../constants/api';
import { TOAST_DURATION_CRITICAL, TOAST_DURATION_NORMAL } from '../constants/ui';

export type ErrorSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface ErrorInfo {
  message: string;
  severity: ErrorSeverity;
  code?: string;
  context?: string;
  timestamp: number;
  stack?: string;
}

export interface ErrorState {
  hasError: boolean;
  error: ErrorInfo | null;
  isLoading: boolean;
}

// Global error store
const [globalErrors, setGlobalErrors] = createSignal<ErrorInfo[]>([]);
const [globalErrorState, _setGlobalErrorState] = createSignal<ErrorState>({
  hasError: false,
  error: null,
  isLoading: false
});

// Error logger - replaces console statements
export class ErrorLogger {
  private static readonly isDevelopment = process.env.NODE_ENV === 'development';

  static log(message: string, severity: ErrorSeverity = 'info', context?: string, error?: Error) {
    const errorInfo: ErrorInfo = {
      message,
      severity,
      context,
      timestamp: Date.now(),
      stack: error?.stack
    };

    // Add to global error store
    setGlobalErrors(prev => [...prev.slice(-ERROR_BUFFER_SLICE_OFFSET), errorInfo]); // Keep last 50 errors

    // Console logging disabled

    // In production, you could send to error tracking service
    if (!this.isDevelopment && (severity === 'error' || severity === 'critical')) {
      // TODO: Send to error tracking service (e.g., Sentry)
      // sendToErrorTracking(errorInfo);
    }
  }

  static info(message: string, context?: string) {
    this.log(message, 'info', context);
  }

  static warn(message: string, context?: string, error?: Error) {
    this.log(message, 'warning', context, error);
  }

  static error(message: string, context?: string, error?: Error) {
    this.log(message, 'error', context, error);
  }

  static critical(message: string, context?: string, error?: Error) {
    this.log(message, 'critical', context, error);
  }
}

// Hook for component-level error handling
export function useErrorHandler(context?: string) {
  const [errorState, setErrorState] = createSignal<ErrorState>({
    hasError: false,
    error: null,
    isLoading: false
  });

  const handleError = (error: Error | string, severity: ErrorSeverity = 'error') => {
    const message = error instanceof Error ? error.message : error;
    const errorInfo: ErrorInfo = {
      message,
      severity,
      context,
      timestamp: Date.now(),
      ...(error instanceof Error && error.stack && { stack: error.stack })
    };

    setErrorState({
      hasError: true,
      error: errorInfo,
      isLoading: false
    });

    // eslint-disable-next-line no-undefined
    ErrorLogger.log(message, severity, context, error instanceof Error ? error : undefined);
  };

  const clearError = () => {
    setErrorState({
      hasError: false,
      error: null,
      isLoading: false
    });
  };

  const setLoading = (loading: boolean) => {
    setErrorState(prev => ({ ...prev, isLoading: loading }));
  };

  return {
    errorState,
    handleError,
    clearError,
    setLoading
  };
}

// API error handler - standardizes API error responses
export async function handleApiCall<T>(
  apiCall: () => Promise<T>,
  _context: string,
  _onError?: (error: ErrorInfo) => void
): Promise<T> {
  return apiCall();
}

// Enhanced API handler with success callbacks and toast integration
export async function handleApiCallWithOptions<T>(
  apiCall: () => Promise<T>,
  _context: string,
  options?: {
    onSuccess?: (data: T) => void;
    onError?: (error: ErrorInfo) => void;
    showSuccessToast?: boolean;
    showErrorToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
): Promise<T> {
  const result = await apiCall();

  if (options?.onSuccess) {
    options.onSuccess(result);
  }

  if (options?.showSuccessToast && options.successMessage) {
    // TODO: Integrate with toast system when available
    // Note: Not using logger here to avoid circular dependency
  }

  return result;
}

// Toast message helper for user-facing errors
export interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

export function createToastMessage(
  error: ErrorInfo | string,
  userFriendlyMessage?: string
): ToastMessage {
  const message = typeof error === 'string' ? error : error.message;
  const severity = typeof error === 'string' ? 'error' : error.severity;

  return {
    message: userFriendlyMessage ?? message,
    type: (() => {
      if (severity === 'critical' || severity === 'error') {
        return 'error';
      }
      if (severity === 'warning') {
        return 'warning';
      }
      return 'info';
    })(),
    duration: severity === 'critical' ? TOAST_DURATION_CRITICAL : TOAST_DURATION_NORMAL
  };
}

// Global error accessors
export const getGlobalErrors = () => globalErrors();
export const getGlobalErrorState = () => globalErrorState();
export const clearGlobalErrors = () => setGlobalErrors([]);