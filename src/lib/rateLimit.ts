import { json } from '@solidjs/router';

import { MINUTES_PER_HOUR, SECONDS_PER_MINUTE, MILLISECONDS_PER_SECOND } from '~/shared/constants/time';

interface RateLimitEntry {
  count: number
  resetTime: number
}

// Rate limit configuration
const CLEANUP_PROBABILITY = 0.01;
const PASSWORD_RESET_WINDOW_MINUTES = 15;
const PASSWORD_RESET_MAX_REQUESTS = 3;
const EMAIL_WINDOW_HOURS = 1;
const EMAIL_MAX_REQUESTS = 5;
const MS_PER_SECOND = MILLISECONDS_PER_SECOND;

// In-memory store for rate limiting (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>();

export interface RateLimitOptions {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Maximum requests per window
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: Date
  retryAfter?: number
}

function cleanupExpiredEntries(now: number) {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime <= now) {
      rateLimitStore.delete(key);
    }
  }
}

export function rateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const { windowMs, maxRequests } = options;

  // Clean up expired entries periodically
  if (Math.random() < CLEANUP_PROBABILITY) { // 1% chance to cleanup on each call
    cleanupExpiredEntries(now);
  }

  const entry = rateLimitStore.get(key);

  if (!entry || entry.resetTime <= now) {
    // Create new window
    const newEntry: RateLimitEntry = {
      count: 1,
      resetTime: now + windowMs
    };
    rateLimitStore.set(key, newEntry);

    return {
      success: true,
      limit: maxRequests,
      remaining: maxRequests - 1,
      reset: new Date(newEntry.resetTime)
    };
  }

  if (entry.count >= maxRequests) {
    // Rate limit exceeded
    return {
      success: false,
      limit: maxRequests,
      remaining: 0,
      reset: new Date(entry.resetTime),
      retryAfter: Math.ceil((entry.resetTime - now) / MS_PER_SECOND)
    };
  }

  // Increment counter
  entry.count += 1;
  rateLimitStore.set(key, entry);

  return {
    success: true,
    limit: maxRequests,
    remaining: maxRequests - entry.count,
    reset: new Date(entry.resetTime)
  };
}

// Specific rate limiters for different use cases
export const passwordResetRateLimit = (ip: string) =>
  rateLimit(`password-reset:${ip}`, {
    windowMs: PASSWORD_RESET_WINDOW_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND, // 15 minutes
    maxRequests: PASSWORD_RESET_MAX_REQUESTS // 3 requests per 15 minutes
  });

export const emailRateLimit = (email: string) =>
  rateLimit(`email:${email}`, {
    windowMs: EMAIL_WINDOW_HOURS * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND, // 1 hour
    maxRequests: EMAIL_MAX_REQUESTS // 5 emails per hour per email address
  });

// Authentication rate limiters
const LOGIN_WINDOW_MINUTES = 15;
const LOGIN_MAX_REQUESTS = 5;
const REGISTER_WINDOW_HOURS = 1;
const REGISTER_MAX_REQUESTS = 3;
const MAGIC_LINK_WINDOW_MINUTES = 15;
const MAGIC_LINK_MAX_REQUESTS = 3;
const CHANGE_PASSWORD_WINDOW_MINUTES = 15;
const CHANGE_PASSWORD_MAX_REQUESTS = 5;

export const loginRateLimit = (ip: string) =>
  rateLimit(`login:${ip}`, {
    windowMs: LOGIN_WINDOW_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND, // 15 minutes
    maxRequests: LOGIN_MAX_REQUESTS // 5 attempts per 15 minutes
  });

export const registerRateLimit = (ip: string) =>
  rateLimit(`register:${ip}`, {
    windowMs: REGISTER_WINDOW_HOURS * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND, // 1 hour
    maxRequests: REGISTER_MAX_REQUESTS // 3 attempts per hour
  });

export const magicLinkRateLimit = (ip: string) =>
  rateLimit(`magic-link:${ip}`, {
    windowMs: MAGIC_LINK_WINDOW_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND, // 15 minutes
    maxRequests: MAGIC_LINK_MAX_REQUESTS // 3 attempts per 15 minutes
  });

export const changePasswordRateLimit = (ip: string) =>
  rateLimit(`change-password:${ip}`, {
    windowMs: CHANGE_PASSWORD_WINDOW_MINUTES * SECONDS_PER_MINUTE * MS_PER_SECOND, // 15 minutes
    maxRequests: CHANGE_PASSWORD_MAX_REQUESTS // 5 attempts per 15 minutes
  });

// Helper to extract client IP from request
const UNKNOWN_IP = 'unknown';

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for can contain multiple IPs (client, proxy1, proxy2, ...)
    // The first IP is the original client
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  return UNKNOWN_IP;
}

// Helper to create rate limit error response
export function createRateLimitResponse(result: RateLimitResult): Response {
  return json(
    {
      error: 'Too many requests. Please try again later.',
      retryAfter: result.retryAfter
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfter),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
        'X-RateLimit-Reset': result.reset.toISOString()
      }
    }
  );
}
