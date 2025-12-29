import { MetaProvider, Title } from '@solidjs/meta';
import { Router, useLocation } from '@solidjs/router';
import { FileRoutes } from '@solidjs/start/router';
import type { JSX, Component } from 'solid-js';
import { Suspense, createMemo, Show } from 'solid-js';

import { isPublicPageRoute, shouldExcludeFromMainLayout } from './lib/routeHelpers';
import { RootLayout, ErrorBoundary, AuthWrapper } from './shared/components';
import { utils, layouts, buttons, typography } from './shared/styles/tailwind-patterns';
import { ErrorLogger } from './shared/utils/errorHandling';

// Constants
const LOADING_TEXT = 'Loading...';
const APP_NAME = import.meta.env.VITE_APP_NAME ?? 'Porcupine';
const IS_DEV = import.meta.env.DEV;

// Extend Window interface for debug utilities
declare global {
  interface Window {
    __DEBUG_PORCUPINE__?: boolean;
  }
}

// Enhanced error handling for route-level errors
const handleRouteError = (error: Error) => {
  ErrorLogger.error(
    `Route error: ${error.message}`,
    'App_RouteError',
    error
  );
};

// Loading fallback component for consistency
const LoadingFallback: Component<{ fullScreen?: boolean }> = (props) => (
  <div class={`${layouts.pageContainer} flex items-center justify-center ${props.fullScreen ? 'min-h-screen' : 'min-h-[400px]'}`}>
    <div class={`text-center ${utils.textSecondary}`}>
      {LOADING_TEXT}
    </div>
  </div>
);

// Protected content wrapper to eliminate duplication
const ProtectedContent: Component<{
  needsAuth: boolean;
  children: JSX.Element;
  fullScreen?: boolean;
}> = (props) => (
  <ErrorBoundary onError={handleRouteError}>
    <Suspense fallback={<LoadingFallback fullScreen={props.fullScreen} />}>
      <Show
        when={!props.needsAuth}
        fallback={<AuthWrapper>{props.children}</AuthWrapper>}
      >
        {props.children}
      </Show>
    </Suspense>
  </ErrorBoundary>
);

// Error fallback component
const AppErrorFallback: Component<{ error: Error; reset: () => void }> = (props) => (
  <div class={`${layouts.flexColumn} ${utils.pageBackground} min-h-screen`}>
    <div class={`${layouts.pageContainer} flex items-center justify-center min-h-screen`}>
      <div class={`text-center space-y-4 ${utils.textPrimary}`}>
        <h1 class={typography.majorHeading}>Application Error</h1>
        <p class={utils.textSecondary}>
          We're sorry, but something went wrong. Please refresh the page to try again.
        </p>
        <button
          onClick={() => props.reset()}
          class={`${buttons.base} ${buttons.primary} ${buttons.md}`}
        >
          Try Again
        </button>
      </div>
    </div>
  </div>
);

const AppRoutes = (props: { children?: JSX.Element }) => {
  const location = useLocation();

  // Check if current path should use the main layout or not
  const excludeFromMainLayout = createMemo(() => {
    return shouldExcludeFromMainLayout(location.pathname);
  });

  // Check if current path requires authentication
  const needsAuth = createMemo(() => {
    return !isPublicPageRoute(location.pathname);
  });

  return (
    <MetaProvider>
      <Title>{APP_NAME}</Title>
      <ErrorBoundary onError={handleRouteError}>
        <div class={`${layouts.flexColumn} ${utils.pageBackground} min-h-screen`}>
          <Show
            when={!excludeFromMainLayout()}
            fallback={
              <ProtectedContent needsAuth={needsAuth()} fullScreen>
                {props.children}
              </ProtectedContent>
            }
          >
            <RootLayout>
              <ProtectedContent needsAuth={needsAuth()}>
                {props.children}
              </ProtectedContent>
            </RootLayout>
          </Show>
        </div>
      </ErrorBoundary>
    </MetaProvider>
  );
};

export default function App() {
  // Development-only logging
  if (IS_DEV) {
    ErrorLogger.info(
      'App component initializing',
      'App_Init'
    );
  }

  // Application-level error handler
  const handleAppError = (error: Error) => {
    ErrorLogger.critical(
      `Application-level error: ${error.message}`,
      'App_Critical',
      error
    );
  };

  return (
    <ErrorBoundary
      onError={handleAppError}
      fallback={(error, reset) => <AppErrorFallback error={error} reset={reset} />}
    >
      <Router root={AppRoutes}>
        <FileRoutes />
      </Router>
    </ErrorBoundary>
  );
}
