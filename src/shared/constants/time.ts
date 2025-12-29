/**
 * Time Constants
 *
 * Centralized time-related constants for consistent time calculations.
 */

// Time unit conversions (in milliseconds)
export const MILLISECONDS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;
export const MINUTES_PER_HOUR = 60;
export const HOURS_PER_DAY = 24;
export const DAYS_PER_WEEK = 7;
export const DAYS_PER_MONTH = 30; // Approximate for calculations
export const MONTHS_PER_YEAR = 12;

// Common time durations in milliseconds
export const ONE_SECOND_MS = 1000;
export const ONE_MINUTE_MS = SECONDS_PER_MINUTE * ONE_SECOND_MS;
export const ONE_HOUR_MS = MINUTES_PER_HOUR * ONE_MINUTE_MS;
export const ONE_DAY_MS = HOURS_PER_DAY * ONE_HOUR_MS;
export const ONE_WEEK_MS = DAYS_PER_WEEK * ONE_DAY_MS;
export const ONE_MONTH_MS = DAYS_PER_MONTH * ONE_DAY_MS;

// Session and token durations
export const SESSION_DURATION_DAYS = 7;
export const TOKEN_EXPIRY_DAYS = 7;
export const TOKEN_EXPIRY_HOURS = 24;

// Days in each month (for date calculations)
// eslint-disable-next-line no-magic-numbers
export const DAYS_IN_MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

// Month indices
export const JANUARY = 0;
export const FEBRUARY = 1;
export const MARCH = 2;
export const APRIL = 3;
export const MAY = 4;
export const JUNE = 5;
export const JULY = 6;
export const AUGUST = 7;
export const SEPTEMBER = 8;
export const OCTOBER = 9;
export const NOVEMBER = 10;
export const DECEMBER = 11;
