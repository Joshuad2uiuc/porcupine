/**
 * TypeScript declarations for SolidStart middleware and API routes
 *
 * This extends SolidStart's built-in types to include our authenticated user
 * from the middleware, providing automatic type inference for API routes.
 */

import type { User } from '@prisma/client';

// Extend SolidStart middleware types
declare module '@solidjs/start/middleware' {
  interface Locals {
    user?: User; // Optional to match actual middleware behavior
  }
}

// Extend SolidStart server function types
declare module '@solidjs/start/server' {
  interface RequestEvent {
    locals: {
      user?: User; // Optional to match actual middleware behavior
    };
  }
}

