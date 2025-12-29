/**
 * Response Helper Utilities
 *
 * Standardized response formatting for API endpoints and middleware
 */

import {
  HTTP_OK,
  HTTP_BAD_REQUEST,
  HTTP_UNAUTHORIZED,
  HTTP_FORBIDDEN,
  HTTP_NOT_FOUND,
  HTTP_CONFLICT,
  HTTP_UNPROCESSABLE_ENTITY,
  HTTP_TOO_MANY_REQUESTS,
  HTTP_INTERNAL_SERVER_ERROR,
  HTTP_BAD_GATEWAY,
  HTTP_SERVICE_UNAVAILABLE
} from '~/shared/constants/httpStatus';

export interface ApiErrorResponse {
  error: string;
  message: string;
  status: number;
  timestamp: string;
}

export interface ApiSuccessResponse<T = unknown> {
  data: T;
  status: number;
  timestamp: string;
}

/**
 * Get error type from HTTP status code
 */
const getErrorTypeFromStatus = (status: number): string => {
  switch (status) {
    case HTTP_BAD_REQUEST: return 'Bad Request';
    case HTTP_UNAUTHORIZED: return 'Unauthorized';
    case HTTP_FORBIDDEN: return 'Forbidden';
    case HTTP_NOT_FOUND: return 'Not Found';
    case HTTP_CONFLICT: return 'Conflict';
    case HTTP_UNPROCESSABLE_ENTITY: return 'Validation Error';
    case HTTP_TOO_MANY_REQUESTS: return 'Rate Limit Exceeded';
    case HTTP_INTERNAL_SERVER_ERROR: return 'Internal Server Error';
    case HTTP_BAD_GATEWAY: return 'Bad Gateway';
    case HTTP_SERVICE_UNAVAILABLE: return 'Service Unavailable';
    default: return 'Error';
  }
};

/**
 * Create standardized error response
 */
export const createErrorResponse = (
  message: string,
  status: number = HTTP_INTERNAL_SERVER_ERROR,
  errorType?: string
): Response => {
  const errorResponse: ApiErrorResponse = {
    error: errorType ?? getErrorTypeFromStatus(status),
    message,
    status,
    timestamp: new Date().toISOString()
  };

  return new Response(
    JSON.stringify(errorResponse),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      }
    }
  );
};

/**
 * Create standardized success response
 */
export const createSuccessResponse = <T>(
  data: T,
  status: number = HTTP_OK
): Response => {
  const successResponse: ApiSuccessResponse<T> = {
    data,
    status,
    timestamp: new Date().toISOString()
  };

  return new Response(
    JSON.stringify(successResponse),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
      }
    }
  );
};

/**
 * Create authentication error response
 */
export const createAuthError = (message: string, status: number = HTTP_UNAUTHORIZED): Response => {
  return createErrorResponse(message, status, status === HTTP_UNAUTHORIZED ? 'Unauthorized' : 'Forbidden');
};

/**
 * Create validation error response
 */
export const createValidationError = (message: string, errors?: Record<string, string[]>): Response => {
  const errorResponse = {
    error: 'Validation Error',
    message,
    status: HTTP_UNPROCESSABLE_ENTITY,
    timestamp: new Date().toISOString(),
    ...(errors && { errors })
  };

  return new Response(
    JSON.stringify(errorResponse),
    {
      status: HTTP_UNPROCESSABLE_ENTITY,
      headers: {
        'Content-Type': 'application/json',
      }
    }
  );
};

/**
 * Create rate limit error response
 */
export const createRateLimitError = (retryAfter?: number): Response => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (retryAfter) {
    headers['Retry-After'] = retryAfter.toString();
  }

  const errorResponse: ApiErrorResponse = {
    error: 'Rate Limit Exceeded',
    message: 'Too many requests. Please try again later.',
    status: HTTP_TOO_MANY_REQUESTS,
    timestamp: new Date().toISOString()
  };

  return new Response(
    JSON.stringify(errorResponse),
    {
      status: HTTP_TOO_MANY_REQUESTS,
      headers
    }
  );
};

/**
 * Extract error details from various error types
 */
export const extractErrorDetails = (error: unknown): { message: string; stack?: string } => {
  if (error instanceof Error) {
    return {
      message: error.message,
      stack: error.stack
    };
  }

  if (typeof error === 'string') {
    return { message: error };
  }

  return { message: 'Unknown error occurred' };
};
