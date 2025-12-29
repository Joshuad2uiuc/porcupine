// Base API Service with shared functionality using Axios
import axios from 'axios';
import type { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import axiosRetry from 'axios-retry';

import type { Result } from '../shared/types/utility';
import { ErrorLogger } from '../shared/utils/errorHandling';

// HTTP Status Code Constants
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504
} as const;

// Request timeout constants
const DEFAULT_TIMEOUT_MS = 30000; // 30 seconds
const REQUEST_ID_RADIX = 36;
const REQUEST_ID_SUBSTRING_START = 2;
const REQUEST_ID_SUBSTRING_END = 11;

// Common Error Codes
export const ERROR_CODES = {
  // Auth errors
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  SESSION_EXPIRED: 'SESSION_EXPIRED',

  // Domain errors
  DOMAIN_PENDING_REVIEW: 'DOMAIN_PENDING_REVIEW',
  DOMAIN_BLOCKED: 'DOMAIN_BLOCKED',
  DOMAIN_NOT_REGISTERED: 'DOMAIN_NOT_REGISTERED',

  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  CONFLICT: 'CONFLICT',

  // Validation errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Server errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE'
} as const;

// Type declarations
interface FetchOptions extends RequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  credentials?: 'include' | 'omit' | 'same-origin';
  timeout?: number;
  retries?: number;
}

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  retryableStatuses: number[];
}

interface BaseApiServiceOptions {
  retryConfig?: Partial<RetryConfig>;
  defaultTimeout?: number;
}

/**
 * Custom error class for API-related errors with HTTP status codes
 * Includes additional context for better debugging
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public endpoint?: string,
    public requestId?: string,
    public method?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Base API service class providing shared functionality for API requests
 * Uses Axios for HTTP requests with automatic retries, timeout handling, and error management
 */
export class BaseApiService {
  protected readonly baseURL: string;
  protected readonly defaultTimeout: number;
  protected readonly retryConfig: RetryConfig;
  protected readonly axiosInstance: AxiosInstance;

  constructor(baseURL: string = '/api', options?: BaseApiServiceOptions) {
    this.baseURL = baseURL;
    this.defaultTimeout = options?.defaultTimeout ?? DEFAULT_TIMEOUT_MS;
    this.retryConfig = {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 5000,
      retryableStatuses: [
        HTTP_STATUS.REQUEST_TIMEOUT,
        HTTP_STATUS.TOO_MANY_REQUESTS,
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        HTTP_STATUS.BAD_GATEWAY,
        HTTP_STATUS.SERVICE_UNAVAILABLE,
        HTTP_STATUS.GATEWAY_TIMEOUT
      ],
      ...options?.retryConfig
    };

    // Create axios instance with base configuration
    this.axiosInstance = axios.create({
      baseURL: this.determineBaseURL(),
      timeout: this.defaultTimeout,
      withCredentials: true, // Include cookies in requests
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Configure retry logic
    this.configureRetries();

    // Configure request interceptors
    this.configureRequestInterceptors();

    // Configure response interceptors
    this.configureResponseInterceptors();
  }

  /**
   * Determines the base URL for axios instance
   * Handles both client-side and server-side URL construction
   * @private
   */
  private determineBaseURL(): string {
    // Client-side: use relative URLs
    if (typeof window !== 'undefined') {
      return this.baseURL;
    }

    // Server-side: use APP_URL environment variable
    const serverBaseUrl = process.env.APP_URL ?? 'http://localhost:3000';
    return new URL(this.baseURL, serverBaseUrl).href;
  }

  /**
   * Configures axios-retry with exponential backoff
   * @private
   */
  private configureRetries(): void {
    axiosRetry(this.axiosInstance, {
      retries: this.retryConfig.maxRetries,
      retryDelay: (retryCount) => {
        const delay = Math.min(
          this.retryConfig.baseDelay * Math.pow(2, retryCount - 1),
          this.retryConfig.maxDelay
        );

        ErrorLogger.warn(
          `API request retry - attempt ${retryCount}/${this.retryConfig.maxRetries}, waiting ${delay}ms`,
          'ApiService_Retry'
        );

        return delay;
      },
      retryCondition: (error: AxiosError) => {
        // Retry on network errors
        if (!error.response) {
          return true;
        }

        // Retry on specific status codes
        return this.retryConfig.retryableStatuses.includes(error.response.status);
      },
      onRetry: (retryCount, error, requestConfig) => {
        const endpoint = requestConfig.url ?? 'unknown';
        const status = error.response?.status ?? 'network error';
        ErrorLogger.warn(
          `Retrying request to ${endpoint} (attempt ${retryCount}/${this.retryConfig.maxRetries}). Status: ${status}`,
          'ApiService_Retry'
        );
      },
    });
  }

  /**
   * Configures request interceptors for adding request IDs and logging
   * @private
   */
  private configureRequestInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // Generate and add request ID for tracking
        const requestId = this.generateRequestId();
        config.headers['x-request-id'] = requestId;

        return config;
      },
      (error) => {
        ErrorLogger.error(
          `Request interceptor error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          'ApiService_RequestInterceptor'
        );
        return Promise.reject(error);
      }
    );
  }

  /**
   * Configures response interceptors for error handling
   * @private
   */
  private configureResponseInterceptors(): void {
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const requestId = error.config?.headers['x-request-id'] as string | undefined;
        const endpoint = error.config?.url ?? 'unknown';
        const method = error.config?.method?.toUpperCase() ?? 'UNKNOWN';

        // Handle timeout errors
        if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
          return Promise.reject(new ApiError(HTTP_STATUS.REQUEST_TIMEOUT, 'Request timeout', endpoint, requestId, method));
        }

        // Handle network errors
        if (!error.response) {
          const errorMessage = error.message;
          return Promise.reject(new ApiError(0, errorMessage, endpoint, requestId, method));
        }

        // Handle HTTP error responses
        const status = error.response.status;
        const errorMessage = this.extractErrorMessage(error.response.data);

        return Promise.reject(new ApiError(status, errorMessage, endpoint, requestId, method));
      }
    );
  }

  /**
   * Generates a unique request ID for tracking
   * @private
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(REQUEST_ID_RADIX).slice(REQUEST_ID_SUBSTRING_START, REQUEST_ID_SUBSTRING_END)}`;
  }

  /**
   * Extracts error message from response data
   * @private
   */
  private extractErrorMessage(data: unknown): string {
    if (typeof data === 'string') {
      return data;
    }

    if (data && typeof data === 'object') {
      const errorData = data as { error?: string; message?: string };
      const errorMessage = errorData.error ?? errorData.message;
      return errorMessage ?? 'API request failed';
    }

    return 'API request failed';
  }

  /**
   * Builds a complete URL from an endpoint path
   * @protected
   * @deprecated Use axios baseURL configuration instead
   */
  protected buildUrl(endpoint: string): string {
    return `${this.baseURL}${endpoint}`;
  }

  /**
   * Performs an HTTP request with automatic retries, timeout, and error handling
   * @protected
   * @template T - The expected response type
   * @param endpoint - The API endpoint path
   * @param options - Request options including method, headers, body, etc.
   * @returns Promise resolving to the typed response data
   * @throws {ApiError} When the request fails or returns an error status
   * @deprecated Use requestWithResult instead for better error handling
   */
  protected async request<T>(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<T> {
    const config: AxiosRequestConfig = {
      url: endpoint,
      method: (options.method ?? 'GET').toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete',
      headers: options.headers,
      timeout: options.timeout,
    };

    // Handle request body
    if (options.body) {
      config.data = JSON.parse(options.body);
    }

    const response = await this.axiosInstance.request<T>(config);
    return response.data;
  }

  /**
   * Performs an HTTP request with automatic retries, timeout, and error handling
   * Returns a Result type for better error handling without exceptions
   * @protected
   * @template T - The expected response type
   * @param endpoint - The API endpoint path
   * @param options - Request options including method, headers, body, etc.
   * @returns Promise resolving to Result<T, ApiError>
   */
  protected async requestWithResult<T>(
    endpoint: string,
    options: FetchOptions = {}
  ): Promise<Result<T, ApiError>> {
    const config: AxiosRequestConfig = {
      url: endpoint,
      method: (options.method ?? 'GET').toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete',
      headers: options.headers,
      timeout: options.timeout,
    };

    // Handle request body
    if (options.body) {
      config.data = JSON.parse(options.body);
    }

    const response = await this.axiosInstance.request<T>(config).catch((error) => {
      return {
        success: false,
        error: error instanceof ApiError ? error : new ApiError(0, 'Unknown error occurred')
      };
    });

    // Check if response is an error result
    if ('success' in response && !response.success) {
      return response as Result<T, ApiError>;
    }

    return {
      success: true,
      data: (response as { data: T }).data
    };
  }

  /**
   * Builds a query string from an object of parameters
   * Filters out undefined values automatically
   * @protected
   * @param params - Object containing query parameters
   * @returns Query string with leading '?' if non-empty, otherwise empty string
   */
  protected buildQueryString(params: Record<string, string | number | boolean | undefined>): string {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value != null) {
        searchParams.append(key, String(value));
      }
    });
    const query = searchParams.toString();
    return query ? `?${query}` : '';
  }
}
