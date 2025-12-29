import { useNavigate } from '@solidjs/router';
import type { JSX } from 'solid-js';
import { createSignal, ErrorBoundary as SolidErrorBoundary, Show } from 'solid-js';

import { utils, cards, shadows, status } from '../styles/tailwind-patterns';
import type { ErrorInfo } from '../utils/errorHandling';
import { ErrorLogger } from '../utils/errorHandling';

import { Button, Icon } from './';


interface ErrorBoundaryProps {
  children: JSX.Element;
  fallback?: (error: Error, reset: () => void) => JSX.Element;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

function DefaultErrorFallback(props: { error: Error; reset: () => void }) {
  const [showDetails, setShowDetails] = createSignal(false);
  const navigate = useNavigate();

  return (
      <div class={'min-h-[400px] flex items-center justify-center p-8 ' +
        `${utils.pageBackground} ${utils.textPrimary}`}>
      <div class={'max-w-md w-full text-center space-y-6 p-8 rounded-lg ' +
        `${cards.background} border ${cards.border} ${shadows.lg}`}>
        {/* Error Icon */}
        <div class="flex justify-center">
          <div class={`p-4 rounded-full ${status.error}`}>
            <Icon
              name="warning"
              class="w-8 h-8"
            />
          </div>
        </div>

        {/* Error Message */}
        <div class="space-y-2">
          <h2 class={`text-xl font-semibold ${utils.textPrimary}`}>
            Something went wrong
          </h2>
          <p class={`text-sm ${utils.textSecondary}`}>
            We encountered an unexpected error. Please try refreshing the page
            or contact support if the problem persists.
          </p>
        </div>

        {/* Actions */}
        <div class="flex flex-col gap-3">
          <Button
            onClick={props.reset}
            variant="primary"
            size="sm"
          >
            Try Again
          </Button>

          <Button
            onClick={() => navigate(0)}
            variant="secondary"
            size="sm"
          >
            Refresh Page
          </Button>

          <Button
            onClick={() => setShowDetails(!showDetails())}
            variant="ghost"
            size="sm"
          >
            {showDetails() ? 'Hide' : 'Show'} Details
          </Button>
        </div>

        {/* Error Details (Development) */}
        <Show when={showDetails()}>
          <div class={'mt-4 p-4 rounded-md text-left text-xs ' +
            `${cards.background} border ${cards.border}`}>
            <div class="font-mono">
              <div class="font-semibold mb-2">Error:</div>
              <div class="mb-4">{props.error.message}</div>

              <Show when={props.error.stack}>
                <div class="font-semibold mb-2">Stack Trace:</div>
                <pre class="whitespace-pre-wrap overflow-auto max-h-40">
                  {props.error.stack}
                </pre>
              </Show>
            </div>
          </div>
        </Show>
      </div>
    </div>
  );
}

export function ErrorBoundary(props: ErrorBoundaryProps): JSX.Element {
  return (
    <SolidErrorBoundary
      fallback={(error: Error, reset: () => void) => {
        // Log error to our centralized system
        ErrorLogger.critical(
          `Error boundary caught: ${error.message}`,
          'ErrorBoundary',
          error
        );

        // Call optional error handler
        if (props.onError) {
          const errorInfo: ErrorInfo = {
            message: error.message,
            severity: 'critical',
            context: 'ErrorBoundary',
            timestamp: Date.now(),
            stack: error.stack
          };
          props.onError(error, errorInfo);
        }

        // Use custom fallback or default
        if (props.fallback) {
          return props.fallback(error, reset);
        }

        return <DefaultErrorFallback error={error} reset={reset} />;
      }}
    >
      {props.children}
    </SolidErrorBoundary>
  );
}