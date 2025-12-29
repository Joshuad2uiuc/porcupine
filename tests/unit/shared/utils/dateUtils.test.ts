/**
 * Date Utils Test Suite
 *
 * ESLint Disables:
 * - max-lines: Comprehensive test coverage requires extensive test cases (600+ lines)
 * - max-lines-per-function: Test suites naturally contain many test cases in describe blocks
 * - no-undefined: Testing undefined as explicit input to utility functions
 */


import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';

import {
  parsePublishedDate,
  formatPublishedDate,
  serializePublishedDate,
  deserializePublishedDate,
  parseDateInput,
  formatDateForDatabase,
  formatCompactDate,
  formatDateLocal,
  validateDateInput,
  validateDatabaseDateFormat
} from '~/shared/utils/dateUtils';

// Test constants - extracted to avoid magic numbers and improve readability
const MUST_BE_FORMAT = 'must be in format';
const TEST_YEAR_MONTH_DAY = '2024-03-15';
const TEST_YEAR_MONTH = '2024-03';
const TEST_YEAR = '2024';
const UNKNOWN = 'Unknown';

// Date component constants
const JANUARY = 0;
const MARCH = 2;
const FIRST_DAY = 1;
const FIFTEENTH_DAY = 15;
const YEAR_2024 = 2024;

// Time constants for formatCompactDate tests

const FIVE_MINUTES = 5 * 60 * 1000;

const TWO_HOURS = 2 * 60 * 60 * 1000;

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000;

const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;

describe('dateUtils', () => {
  // ============================================================================
  // parsePublishedDate
  // ============================================================================

  describe('parsePublishedDate', () => {
    test('returns null for null input', () => {
      expect(parsePublishedDate(null)).toBeNull();
    });

    test('returns null for undefined input', () => {
      expect(parsePublishedDate(undefined)).toBeNull();
    });

    test('returns null for empty string', () => {
      expect(parsePublishedDate('')).toBeNull();
    });

    test('returns Date object unchanged', () => {
      const date = new Date(TEST_YEAR_MONTH_DAY);
      expect(parsePublishedDate(date)).toBe(date);
    });

    test('parses year-only format (2024)', () => {
      const result = parsePublishedDate(TEST_YEAR);
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(YEAR_2024);
      expect(result?.getUTCMonth()).toBe(JANUARY);
      expect(result?.getUTCDate()).toBe(FIRST_DAY);
    });

    test('parses YYYY-MM format (2024-03)', () => {
      const result = parsePublishedDate(TEST_YEAR_MONTH);
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(YEAR_2024);
      expect(result?.getUTCMonth()).toBe(MARCH); // 0-indexed
      expect(result?.getUTCDate()).toBe(FIRST_DAY);
    });

    test('parses YYYY-MM-DD format (2024-03-15)', () => {
      const result = parsePublishedDate(TEST_YEAR_MONTH_DAY);
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(YEAR_2024);
      expect(result?.getUTCMonth()).toBe(MARCH);
      expect(result?.getUTCDate()).toBe(FIFTEENTH_DAY);
    });

    test('returns null for invalid date string', () => {
      expect(parsePublishedDate('not-a-date')).toBeNull();
    });

    test('parses short year format as date string', () => {
      // '202' gets parsed as a date string, not year-only
      const result = parsePublishedDate('202');
      expect(result).toBeInstanceOf(Date);
    });

    test('trims whitespace from input', () => {
      const result = parsePublishedDate('  2024  ');
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(2024);
    });

    test('parses ISO date string', () => {
      const result = parsePublishedDate('2024-03-15T12:00:00Z');
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(2024);
    });
  });

  // ============================================================================
  // formatPublishedDate
  // ============================================================================

  describe('formatPublishedDate', () => {
    test('returns "Unknown" for null input', () => {
      expect(formatPublishedDate(null)).toBe(UNKNOWN);
    });

    test('returns "Unknown" for undefined input', () => {
      expect(formatPublishedDate(undefined)).toBe(UNKNOWN);
    });

    test('formats year-only', () => {
      const date = new Date(TEST_YEAR_MONTH_DAY);
      const result = formatPublishedDate(date, 'year');
      expect(result).toBe(TEST_YEAR);
    });

    test('formats month and year', () => {
      const date = new Date(TEST_YEAR_MONTH_DAY);
      const result = formatPublishedDate(date, 'month');
      expect(result).toBe('Mar 2024');
    });

    test('formats full date', () => {
      const date = new Date('2024-03-15T00:00:00Z');
      const result = formatPublishedDate(date, 'full');

      expect(result).toMatch(/^Mar \d{1,2}, 2024$/);
    });

    test('defaults to full format when no format specified', () => {
      const date = new Date('2024-03-15T00:00:00Z');
      const result = formatPublishedDate(date);

      expect(result).toMatch(/^Mar \d{1,2}, 2024$/);
    });
  });

  // ============================================================================
  // serializePublishedDate & deserializePublishedDate
  // ============================================================================

  describe('serializePublishedDate', () => {
    test('returns null for null input', () => {
      expect(serializePublishedDate(null)).toBeNull();
    });

    test('returns null for undefined input', () => {
      expect(serializePublishedDate(undefined)).toBeNull();
    });

    test('converts Date to ISO string', () => {
      const date = new Date('2024-03-15T12:00:00Z');
      const result = serializePublishedDate(date);
      expect(result).toBe('2024-03-15T12:00:00.000Z');
    });
  });

  describe('deserializePublishedDate', () => {
    test('returns null for null input', () => {
      expect(deserializePublishedDate(null)).toBeNull();
    });

    test('returns null for undefined input', () => {
      expect(deserializePublishedDate(undefined)).toBeNull();
    });

    test('parses ISO string to Date', () => {
      const result = deserializePublishedDate('2024-03-15T12:00:00.000Z');
      expect(result).toBeInstanceOf(Date);

      expect(result?.getUTCFullYear()).toBe(2024);
    });
  });

  // ============================================================================
  // parseDateInput
  // ============================================================================

  describe('parseDateInput', () => {
    test('parses year-only CE date (2024)', () => {
      const result = parseDateInput(TEST_YEAR);
      expect(result).toEqual({
        year: 2024,
        month: null,
        day: null,
        era: 'CE'
      });
    });

    test('parses year-only BCE date (800 BCE)', () => {
      const result = parseDateInput('800 BCE');
      expect(result).toEqual({

        year: 800,
        month: null,
        day: null,
        era: 'BCE'
      });
    });

    test('parses year-only BCE date with BC variant (800 BC)', () => {
      const result = parseDateInput('800 BC');
      expect(result).toEqual({
        year: 800,
        month: null,
        day: null,
        era: 'BCE'
      });
    });

    test('parses negative year format (-800)', () => {
      const result = parseDateInput('-800');
      // Negative year is parsed, but the substring operation gets '800' as both year and tries to parse month

      expect(result.year).toBe(800);
      expect(result.era).toBe('BCE');
    });

    test('parses full CE date with slashes (2024/03/15)', () => {
      const result = parseDateInput('2024/03/15');
      expect(result).toEqual({
        year: 2024,
        month: 3,
        day: 15,
        era: 'CE'
      });
    });

    test('parses full CE date with dashes (2024-03-15)', () => {
      const result = parseDateInput(TEST_YEAR_MONTH_DAY);
      expect(result).toEqual({
        year: 2024,
        month: 3,
        day: 15,
        era: 'CE'
      });
    });

    test('parses full BCE date (800-01-15 BCE)', () => {
      const result = parseDateInput('800-01-15 BCE');
      expect(result).toEqual({
        year: 800,
        month: 1,
        day: 15,
        era: 'BCE'
      });
    });

    test('parses year-month format (2024-03)', () => {
      const result = parseDateInput(TEST_YEAR_MONTH);
      expect(result).toEqual({
        year: 2024,
        month: 3,
        day: null,
        era: 'CE'
      });
    });

    test('parses year-month BCE format (800/03 BCE)', () => {
      const result = parseDateInput('800/03 BCE');
      expect(result).toEqual({
        year: 800,
        month: 3,
        day: null,
        era: 'BCE'
      });
    });

    test('trims whitespace from input', () => {
      const result = parseDateInput('  2024  ');
      expect(result).toEqual({
        year: 2024,
        month: null,
        day: null,
        era: 'CE'
      });
    });
  });

  // ============================================================================
  // formatDateForDatabase
  // ============================================================================

  describe('formatDateForDatabase', () => {
    test('formats full CE date', () => {
      const parsed = { year: 2024, month: 3, day: 15, era: 'CE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe(TEST_YEAR_MONTH_DAY);
    });

    test('formats full BCE date with negative year', () => {
      const parsed = { year: 800, month: 1, day: 15, era: 'BCE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('-800-01-15');
    });

    test('formats year-only CE date with 00-00', () => {
      const parsed = { year: 2024, month: null, day: null, era: 'CE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('2024-00-00');
    });

    test('formats year-only BCE date with 00-00', () => {
      const parsed = { year: 800, month: null, day: null, era: 'BCE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('-800-00-00');
    });

    test('formats year-month CE date with 00 day', () => {
      const parsed = { year: 2024, month: 3, day: null, era: 'CE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('2024-03-00');
    });

    test('formats year-month BCE date with 00 day', () => {
      const parsed = { year: 800, month: 3, day: null, era: 'BCE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('-800-03-00');
    });

    test('pads single-digit months and days with zeros', () => {
      const parsed = { year: 2024, month: 3, day: 5, era: 'CE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('2024-03-05');
    });

    test('pads years less than 4 digits', () => {
      const parsed = { year: 42, month: 1, day: 1, era: 'CE' as const };
      const result = formatDateForDatabase(parsed);
      expect(result).toBe('0042-01-01');
    });
  });

  // ============================================================================
  // formatCompactDate
  // ============================================================================

  describe('formatCompactDate', () => {
    const mockNow = new Date('2024-03-15T12:00:00Z');

    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(mockNow);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    test('returns "Now" for very recent time (less than 1 minute ago)', () => {
      const date = new Date(mockNow.getTime() - 30000);
      const result = formatCompactDate(date);
      expect(result).toBe('Now');
    });

    test('returns minutes for recent times (5m)', () => {
      const date = new Date(mockNow.getTime() - FIVE_MINUTES);
      const result = formatCompactDate(date);
      expect(result).toBe('5m');
    });

    test('returns hours for times within a day (2h)', () => {
      const date = new Date(mockNow.getTime() - TWO_HOURS);
      const result = formatCompactDate(date);
      expect(result).toBe('2h');
    });

    test('returns days for times within a week (3d)', () => {
      const date = new Date(mockNow.getTime() - THREE_DAYS);
      const result = formatCompactDate(date);
      expect(result).toBe('3d');
    });

    test('returns weeks for times within a month (2w)', () => {
      const date = new Date(mockNow.getTime() - TWO_WEEKS);
      const result = formatCompactDate(date);
      expect(result).toBe('2w');
    });

    test('returns months for times within a year (6mo)', () => {
      const date = new Date(mockNow.getTime() - SIX_MONTHS);
      const result = formatCompactDate(date);
      expect(result).toBe('6mo');
    });

    test('returns full date for times over a year', () => {
      const date = new Date('2023-01-15T12:00:00Z');
      const result = formatCompactDate(date);
      expect(result).toMatch(/1\/15\/23/);
    });

    test('returns "Ancient" for BCE dates (negative year)', () => {
      const result = formatCompactDate('-0800-01-01T00:00:00Z');
      expect(result).toBe('Ancient');
    });

    test('returns "Invalid" for invalid date', () => {
      const result = formatCompactDate('not-a-date');
      expect(result).toBe('Invalid');
    });

    test('handles future dates (Tomorrow)', () => {
      const date = new Date(mockNow.getTime() + 24 * 60 * 60 * 1000);
      const result = formatCompactDate(date);
      expect(result).toBe('Tomorrow');
    });

    test('handles future dates (Today/Tomorrow)', () => {
      const date = new Date(mockNow.getTime() + 1000); // 1 second in future
      const result = formatCompactDate(date);
      // Could be Today or Tomorrow depending on timing precision
      expect(['Today', 'Tomorrow']).toContain(result);
    });

    test('handles future dates within a week (2d)', () => {
      const date = new Date(mockNow.getTime() + 2 * 24 * 60 * 60 * 1000);
      const result = formatCompactDate(date);
      expect(result).toBe('2d');
    });
  });

  // ============================================================================
  // formatDateLocal
  // ============================================================================

  describe('formatDateLocal', () => {
    test('formats Date object', () => {
      const date = new Date('2024-03-15T12:00:00Z');
      const result = formatDateLocal(date);
      expect(result).toBe('3/15/2024');
    });

    test('returns "Ancient date (BCE)" for Invalid Date objects', () => {
      const invalidDate = new Date('invalid');
      const result = formatDateLocal(invalidDate);
      expect(result).toBe('Ancient date (BCE)');
    });

    test('formats PostgreSQL BCE date (-0800-01-01)', () => {
      const result = formatDateLocal('-0800-01-01');
      expect(result).toBe('1/1/800 BCE');
    });

    test('formats PostgreSQL BCE year-only (-0800-00-00)', () => {
      const result = formatDateLocal('-0800-00-00');
      expect(result).toBe('800 BCE');
    });

    test('formats PostgreSQL BCE year-month (-0800-03-00)', () => {
      const result = formatDateLocal('-0800-03-00');
      expect(result).toBe('3/800 BCE');
    });

    test('formats ISO date string with 00-00 pattern (year only)', () => {
      const result = formatDateLocal('2024-00-00T00:00:00Z');
      expect(result).toBe(TEST_YEAR);
    });

    test('formats ISO date string with month-00 pattern', () => {
      const result = formatDateLocal('2024-03-00T00:00:00Z');
      expect(result).toBe('3/2024');
    });

    test('formats ISO date string with full date', () => {
      const result = formatDateLocal('2024-03-15T00:00:00Z');
      expect(result).toBe('3/15/2024');
    });

    test('formats standard date format YYYY-MM-DD', () => {
      const result = formatDateLocal(TEST_YEAR_MONTH_DAY);
      expect(result).toMatch(/3\/15\/2024/);
    });

    test('formats year-only standard format', () => {
      const result = formatDateLocal(TEST_YEAR);
      expect(result).toBe(TEST_YEAR);
    });

    test('formats year-only with BCE', () => {
      const result = formatDateLocal('800 BCE');
      expect(result).toBe('800 BCE');
    });

    test('handles YYYY-00-00 format (year only)', () => {
      const result = formatDateLocal('2024-00-00');
      expect(result).toBe(TEST_YEAR);
    });

    test('handles YYYY-MM-00 format (year-month)', () => {
      const result = formatDateLocal('2024-03-00');
      expect(result).toBe('3/2024');
    });

    test('trims whitespace from input', () => {
      const result = formatDateLocal('  2024  ');
      expect(result).toBe(TEST_YEAR);
    });
  });

  // ============================================================================
  // validateDateInput
  // ============================================================================

  describe('validateDateInput', () => {
    test('returns valid for empty input', () => {
      const result = validateDateInput('');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for whitespace-only input', () => {
      const result = validateDateInput('   ');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for valid CE year', () => {
      const result = validateDateInput(TEST_YEAR);
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for valid BCE year', () => {
      const result = validateDateInput('800 BCE');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for full CE date', () => {
      const result = validateDateInput(TEST_YEAR_MONTH_DAY);
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for leap year February 29', () => {
      const result = validateDateInput('2024-02-29');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns invalid for year 0', () => {
      const result = validateDateInput('0');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Year must be a positive number');
    });

    test('returns invalid for negative year without proper formatting', () => {
      const result = validateDateInput('NaN');
      expect(result.isValid).toBe(false);
    });

    test('returns invalid for year too far in future', () => {
      const futureYear = new Date().getFullYear() + 20;
      const result = validateDateInput(futureYear.toString());
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Year cannot be more than 10 years in the future');
    });

    test('returns invalid for BCE year over 10,000', () => {
      const result = validateDateInput('15000 BCE');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('BCE year seems unreasonably large (max 10,000 BCE)');
    });

    test('returns invalid for month 0', () => {
      const result = validateDateInput('2024-00-15');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Month must be between 1 and 12');
    });

    test('returns invalid for month 13', () => {
      const result = validateDateInput('2024-13-15');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Month must be between 1 and 12');
    });

    test('returns invalid for day 0', () => {
      const result = validateDateInput('2024-03-00');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Day must be between 1 and 31');
    });

    test('returns invalid for day 32', () => {
      const result = validateDateInput('2024-03-32');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Day must be between 1 and 31');
    });

    test('returns invalid for February 30', () => {
      const result = validateDateInput('2024-02-30');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('February only has');
    });

    test('returns invalid for February 29 in non-leap year', () => {
      const result = validateDateInput('2023-02-29');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('February only has 28 days');
    });

    test('returns invalid for April 31', () => {
      const result = validateDateInput('2024-04-31');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('April only has 30 days');
    });

    test('returns valid for year-month format', () => {
      const result = validateDateInput(TEST_YEAR_MONTH);
      expect(result).toEqual({ isValid: true, error: null });
    });
  });

  // ============================================================================
  // validateDatabaseDateFormat
  // ============================================================================

  describe('validateDatabaseDateFormat', () => {
    test('returns valid for empty input', () => {
      const result = validateDatabaseDateFormat('');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for whitespace-only input', () => {
      const result = validateDatabaseDateFormat('   ');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for full CE date (2024-03-15)', () => {
      const result = validateDatabaseDateFormat(TEST_YEAR_MONTH_DAY);
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for full BCE date (-800-03-15)', () => {
      const result = validateDatabaseDateFormat('-800-03-15');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for year-only CE format (2024-00-00)', () => {
      const result = validateDatabaseDateFormat('2024-00-00');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for year-only BCE format (-800-00-00)', () => {
      const result = validateDatabaseDateFormat('-800-00-00');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns valid for year-month format (2024-03-00)', () => {
      const result = validateDatabaseDateFormat('2024-03-00');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns invalid for wrong format (2024/03/15)', () => {
      const result = validateDatabaseDateFormat('2024/03/15');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain(MUST_BE_FORMAT);
    });

    test('returns invalid for month 13', () => {
      const result = validateDatabaseDateFormat('2024-13-15');
      expect(result.isValid).toBe(false);
      // Regex fails before reaching validation logic
      expect(result.error).toContain(MUST_BE_FORMAT);
    });

    test('returns invalid for day 32', () => {
      const result = validateDatabaseDateFormat('2024-03-32');
      expect(result.isValid).toBe(false);
      // Regex fails before reaching validation logic
      expect(result.error).toContain(MUST_BE_FORMAT);
    });

    test('returns invalid for year 0', () => {
      const result = validateDatabaseDateFormat('0000-03-15');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Year must be between 1 and 99999');
    });

    test('returns invalid for year over 99999', () => {
      const result = validateDatabaseDateFormat('100000-03-15');
      expect(result.isValid).toBe(false);
      // Regex fails first with 6-digit year
      expect(result.error).toContain(MUST_BE_FORMAT);
    });

    test('returns invalid when month is 00 but day is not', () => {
      const result = validateDatabaseDateFormat('2024-00-15');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('If month is 00 (unknown), day must also be 00');
    });

    test('returns valid for single-digit year with padding', () => {
      const result = validateDatabaseDateFormat('0042-01-01');
      expect(result).toEqual({ isValid: true, error: null });
    });

    test('returns invalid for 5-digit year (fails regex)', () => {
      const result = validateDatabaseDateFormat('100000-01-01');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain(MUST_BE_FORMAT);
    });
  });
});
