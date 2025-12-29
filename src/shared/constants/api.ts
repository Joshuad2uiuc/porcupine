/**
 * API Constants
 *
 * Centralized API-related constants for timeouts, delays, and request configuration.
 */

import { SECONDS_PER_MINUTE, MINUTES_PER_HOUR, ONE_SECOND_MS, ONE_MINUTE_MS } from './time';

// Request timeouts (in milliseconds)
export const API_TIMEOUT_DEFAULT_MS = 30000; // 30 seconds
export const API_TIMEOUT_METADATA_EXTRACTION_MS = 10000; // 10 seconds for metadata extraction
export const API_TIMEOUT_SHORT_MS = 5000; // 5 seconds

// Request retry configuration
export const API_RETRY_MAX_RETRIES = 3;
export const API_RETRY_BASE_DELAY_MS = 1000; // 1 second
export const API_RETRY_MAX_DELAY_MS = 5000; // 5 seconds

// Request ID generation
export const REQUEST_ID_RADIX = 36;
export const REQUEST_ID_SUBSTRING_START = 2;
export const REQUEST_ID_SUBSTRING_END = 11;

// Error buffer limits
export const ERROR_BUFFER_SIZE = 50; // Keep last 50 errors
export const ERROR_BUFFER_SLICE_OFFSET = 49; // Slice offset to keep last 50

// HTTP Status Codes
export const HTTP_STATUS_ACCEPTED = 202; // Accepted (for pending review)
export const HTTP_STATUS_FORBIDDEN = 403; // Forbidden (for blocked domains)
export const HTTP_STATUS_OK = 200;
export const HTTP_STATUS_CREATED = 201;
export const HTTP_STATUS_BAD_REQUEST = 400;
export const HTTP_STATUS_UNAUTHORIZED = 401;
export const HTTP_STATUS_NOT_FOUND = 404;
export const HTTP_STATUS_INTERNAL_SERVER_ERROR = 500;
export const HTTP_STATUS_UNPROCESSABLE_ENTITY = 422;

// Logger configuration
export const LOGGER_FLUSH_INTERVAL_MS = 5000; // 5 seconds
export const LOGGER_MAX_BUFFER_SIZE = 100;
export const LOGGER_MAX_LOG_ENTRIES = 1000;
export const LOGGER_CLEANUP_INTERVAL_MS = 10 * SECONDS_PER_MINUTE * ONE_SECOND_MS; // 10 minutes
export const LOGGER_CLEANUP_AGE_MS = 2 * MINUTES_PER_HOUR * ONE_MINUTE_MS; // 2 hours

