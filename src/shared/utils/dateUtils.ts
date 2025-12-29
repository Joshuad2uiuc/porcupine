/**
 * Date utility functions for Porcupine Web
 * Handles date parsing, formatting, validation for various formats including BCE dates
 * and publishedDate conversions for book/article metadata
 */

// ============================================================================
// PUBLISHED DATE UTILITIES (existing)
// ============================================================================

/**
 * Parse various date string formats into a Date object
 * Handles: YYYY, YYYY-MM, YYYY-MM-DD, and natural language dates
 */
export function parsePublishedDate(input: string | Date | null | undefined): Date | null {
  if (!input) {
    return null;
  }
  if (input instanceof Date) {
    return input;
  }

  const trimmed = input.trim();

  // Handle year-only format (common in books): "2024"
  if (/^\d{4}$/.test(trimmed)) {
    return new Date(`${trimmed}-01-01T00:00:00Z`);
  }

  // Handle YYYY-MM format: "2024-03"
  if (/^\d{4}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}-01T00:00:00Z`);
  }

  // Handle YYYY-MM-DD format: "2024-03-15"
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return new Date(`${trimmed}T00:00:00Z`);
  }

  // Try to parse as standard date format
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Format a Date object for display
 */
export function formatPublishedDate(
  date: Date | null | undefined,
  format: 'year' | 'month' | 'full' = 'full'
): string {
  if (!date) {
    return 'Unknown';
  }

  let options: Intl.DateTimeFormatOptions;
  if (format === 'year') {
    options = { year: 'numeric' };
  } else if (format === 'month') {
    options = { year: 'numeric', month: 'short' };
  } else {
    options = { year: 'numeric', month: 'short', day: 'numeric' };
  }

  return new Intl.DateTimeFormat('en-US', options).format(date);
}

/**
 * Convert Date to ISO string for API transmission
 */
export function serializePublishedDate(date: Date | null | undefined): string | null {
  if (!date) {
    return null;
  }
  return date.toISOString();
}

/**
 * Parse ISO string from API into Date
 */
export function deserializePublishedDate(isoString: string | null | undefined): Date | null {
  if (!isoString) {
    return null;
  }
  return parsePublishedDate(isoString);
}

// ============================================================================
// CONSTANTS FOR DATE CALCULATIONS
// ============================================================================

const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const DAYS_PER_WEEK = 7;
const DAYS_PER_MONTH = 30;
const WEEKS_PER_MONTH = 4;
const MONTHS_PER_YEAR = 12;
const PADDING_WIDTH = 2;
const PADDING_WIDTH_YEAR = 4;
const YEAR_DIGITS = 100;
const MAX_BCE_YEAR = 10000;
const FUTURE_YEAR_BUFFER = 10;
const MIN_MONTH = 1;
const MAX_MONTH = 12;
const MIN_DAY = 1;
const MAX_DAY = 31;
const MONTH_FEBRUARY = 2;
const LEAP_YEAR_REFORM_YEAR = 1582;
const DAYS_IN_FEBRUARY = 28;
const DAYS_IN_FEBRUARY_LEAP = 29;
const DAYS_IN_SHORT_MONTH = 30;
const DAYS_IN_LONG_MONTH = 31;
const LEAP_YEAR_DIVISOR_4 = 4;
const LEAP_YEAR_DIVISOR_100 = 100;
const LEAP_YEAR_DIVISOR_400 = 400;
const MAX_YEAR = 99999;
const MIN_YEAR = 1;
const DATE_PARTS_COUNT = 3; // Year, month, day

// Helper type for optional date fields with null instead of undefined
interface OptionalDateFields {
  year: number;
  month: number | null;
  day: number | null;
  era: 'BCE' | 'CE';
}

// ============================================================================
// DATE PARSING (for content dates including BCE)
// ============================================================================

/**
 * Parse date input to handle various formats including BCE dates and year-only dates
 */
export function parseDateInput(input: string): OptionalDateFields {
  const cleanedInput = input.trim();

  // Check for explicit BCE/BC indicators
  const hasExplicitBCE = /\b(bce?|bc)\b/i.test(cleanedInput);
  const dateWithoutEra = cleanedInput.replace(/\b(bce?|bc)\b/gi, '').trim();

  // Handle negative year format (e.g., "-800")
  let year: number;
  let era: 'BCE' | 'CE' = 'CE';

  if (dateWithoutEra.startsWith('-')) {
    year = Number.parseInt(dateWithoutEra.substring(1));
    era = 'BCE';
  } else {
    year = Number.parseInt(dateWithoutEra.split(/[/-]/)[0] ?? '0');
    era = hasExplicitBCE ? 'BCE' : 'CE';
  }

  // Handle different date formats
  const FULL_DATE_PARTS_COUNT = 3;
  if (dateWithoutEra.includes('/') || dateWithoutEra.includes('-')) {
    const parts = dateWithoutEra.split(/[/-]/);
    if (parts.length >= FULL_DATE_PARTS_COUNT) {
      // Full date: YYYY/MM/DD or YYYY-MM-DD
      return {
        year: Math.abs(year),
        month: Number.parseInt(parts[1] ?? '0'),
        day: Number.parseInt(parts[2] ?? '0'),
        era
      };
    } else if (parts.length === 2) {
      // Year and month: YYYY/MM or YYYY-MM
      return {
        year: Math.abs(year),
        month: Number.parseInt(parts[1] ?? '0'),
        day: null,
        era
      };
    }
  }

  // Year only
  return {
    year: Math.abs(year),
    month: null,
    day: null,
    era
  };
}

/**
 * Convert parsed date to database-compatible format
 */
export function formatDateForDatabase(parsed: OptionalDateFields): string {
  const { year, month, day, era } = parsed;

  // For BCE dates, use negative year in PostgreSQL format
  const dbYear = era === 'BCE' ? -year : year;

  if (month != null && day != null) {
    // Full date
    return `${dbYear.toString().padStart(PADDING_WIDTH_YEAR, '0')}-${month.toString().padStart(PADDING_WIDTH, '0')}-${day.toString().padStart(PADDING_WIDTH, '0')}`;
  } else if (month != null) {
    // Year and month - use 00 for unknown day
    return `${dbYear.toString().padStart(PADDING_WIDTH_YEAR, '0')}-${month.toString().padStart(PADDING_WIDTH, '0')}-00`;
  } else {
    // Year only - use 00/00 for unknown month/day
    return `${dbYear.toString().padStart(PADDING_WIDTH_YEAR, '0')}-00-00`;
  }
}

// ============================================================================
// COMPACT DATE FORMATTING (for mobile displays)
// ============================================================================

/**
 * Helper function to format future dates
 */
function formatFutureDate(date: Date, diffDays: number): string {
  if (diffDays === 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Tomorrow';
  }
  if (diffDays < DAYS_PER_WEEK) {
    return `${diffDays}d`;
  }
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear() % YEAR_DIGITS}`;
}

/**
 * Helper function to format past dates
 */
function formatPastDate(
  diffMins: number,
  diffHours: number,
  diffDays: number,
  diffWeeks: number,
  diffMonths: number,
  date: Date
): string {
  if (diffMins < MINUTES_PER_HOUR) {
    if (diffMins < 1) {
      return 'Now';
    }
    return `${diffMins}m`;
  }
  if (diffHours < HOURS_PER_DAY) {
    return `${diffHours}h`;
  }
  if (diffDays < DAYS_PER_WEEK) {
    return `${diffDays}d`;
  }
  if (diffWeeks < WEEKS_PER_MONTH) {
    return `${diffWeeks}w`;
  }
  if (diffMonths < MONTHS_PER_YEAR) {
    return `${diffMonths}mo`;
  }
  const year = date.getFullYear() % YEAR_DIGITS;
  return `${date.getMonth() + 1}/${date.getDate()}/${year.toString().padStart(PADDING_WIDTH, '0')}`;
}

/**
 * Format date for compact mobile display (10m, 5h, 2d, 5/21/24)
 */
export function formatCompactDate(dateValue: string | Date): string {
  let date: Date;

  // Handle string dates
  if (typeof dateValue === 'string') {
    // Handle PostgreSQL dates with negative years (BCE dates)
    if (dateValue.startsWith('-')) {
      // For BCE dates, show "Ancient" on mobile
      return 'Ancient';
    }
    date = new Date(dateValue);
  } else {
    date = dateValue;
  }

  // Check if date is invalid
  if (Number.isNaN(date.getTime())) {
    return 'Invalid';
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE));
  const diffHours = Math.floor(
    diffMs / (MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE * MINUTES_PER_HOUR)
  );
  const diffDays = Math.floor(
    diffMs / (MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE * MINUTES_PER_HOUR * HOURS_PER_DAY)
  );
  const diffWeeks = Math.floor(diffDays / DAYS_PER_WEEK);
  const diffMonths = Math.floor(diffDays / DAYS_PER_MONTH);

  // Future dates
  if (diffMs < 0) {
    return formatFutureDate(date, Math.abs(diffDays));
  }

  // Past dates
  return formatPastDate(diffMins, diffHours, diffDays, diffWeeks, diffMonths, date);
}

// ============================================================================
// FULL DATE FORMATTING (for display)
// ============================================================================

/**
 * Format Date object for display
 */
function formatDateObject(dateValue: Date): string {
  // Check if it's an Invalid Date (likely BCE from PostgreSQL)
  if (Number.isNaN(dateValue.getTime())) {
    return 'Ancient date (BCE)';
  }

  // Normal Date object
  const year = dateValue.getUTCFullYear();
  return `${dateValue.getUTCMonth() + 1}/${dateValue.getUTCDate()}/${year}`;
}

/**
 * Format PostgreSQL negative year format (BCE dates)
 */
function formatPostgreSQLBCEDate(dateWithoutEra: string): string {
  const parts = dateWithoutEra.substring(1).split('-');
  const year = Number.parseInt(parts[0] ?? '0');

  if (parts.length !== DATE_PARTS_COUNT) {
    return `${year} BCE`;
  }

  const month = parts[1];
  const day = parts[2];

  // Check for 00/00 pattern (year only)
  if (month === '00' && day === '00') {
    return `${year} BCE`;
  }
  // Check for month/00 pattern (year and month only)
  if (day === '00') {
    return `${Number.parseInt(month ?? '0')}/${year} BCE`;
  }
  // Full date
  return `${Number.parseInt(month ?? '0')}/${Number.parseInt(day ?? '0')}/${year} BCE`;
}

/**
 * Format ISO date string (handles 00/00 patterns)
 */
function formatISODateString(dateWithoutEra: string, cleanedDate: string): string {
  const datePart = dateWithoutEra.split('T')[0];
  if (!datePart) {
    return cleanedDate;
  }

  const [yearStr, monthStr, dayStr] = datePart.split('-');
  const year = Number.parseInt(yearStr ?? '0');

  // Check for 00/00 pattern (year only)
  if (monthStr === '00' && dayStr === '00') {
    return year.toString();
  }
  // Check for month/00 pattern (year and month only)
  if (dayStr === '00') {
    return `${Number.parseInt(monthStr ?? '0')}/${year}`;
  }
  // Full date - use Date object for proper formatting
  const isoDate = new Date(dateWithoutEra);
  if (!Number.isNaN(isoDate.getTime())) {
    const month = isoDate.getUTCMonth() + 1;
    const day = isoDate.getUTCDate();
    return `${month}/${day}/${year}`;
  }
  // Fallback if Date parsing fails
  return `${Number.parseInt(monthStr ?? '0')}/${Number.parseInt(dayStr ?? '0')}/${year}`;
}

/**
 * Format standard date format (YYYY-MM-DD with optional BCE)
 */
function formatStandardDate(dateWithoutEra: string, hasExplicitBCE: boolean): string {
  const [yearStr, month, day] = dateWithoutEra.split('-');
  const year = Number.parseInt(yearStr ?? '0');

  if (!month || !day) {
    return hasExplicitBCE ? `${year} BCE` : year.toString();
  }

  // Check for 00/00 pattern (year only)
  if (month === '00' && day === '00') {
    return hasExplicitBCE ? `${year} BCE` : year.toString();
  }
  // Check for month/00 pattern (year and month only)
  if (day === '00') {
    const monthNum = Number.parseInt(month);
    return hasExplicitBCE ? `${monthNum}/${year} BCE` : `${monthNum}/${year}`;
  }
  // Full date
  const localDate = new Date(year, Number.parseInt(month) - 1, Number.parseInt(day));
  const formattedDate = localDate.toLocaleDateString();
  return hasExplicitBCE ? `${formattedDate} BCE` : formattedDate;
}

/**
 * Format year-only dates
 */
function formatYearOnly(dateWithoutEra: string, hasExplicitBCE: boolean, cleanedDate: string): string {
  const year = Number.parseInt(dateWithoutEra);

  if (Number.isNaN(year)) {
    return cleanedDate; // Return original if we can't parse
  }

  return hasExplicitBCE ? `${year} BCE` : year.toString();
}

/**
 * Format date string or Date object for display
 * Handles various formats including BCE dates, ISO dates, and partial dates
 */
export function formatDateLocal(dateValue: string | Date): string {
  // Handle Date objects (including Invalid Date from BCE)
  if (dateValue instanceof Date) {
    return formatDateObject(dateValue);
  }

  // Handle string dates
  const cleanedDate = dateValue.trim();

  // Check for explicit BCE/BC indicators
  const hasExplicitBCE = /\b(bce?|bc)\b/i.test(cleanedDate);
  const dateWithoutEra = cleanedDate.replace(/\b(bce?|bc)\b/gi, '').trim();

  // Handle PostgreSQL DATE format with negative years (e.g., "-0800-01-01", "-0800-00-00")
  if (dateWithoutEra.startsWith('-')) {
    return formatPostgreSQLBCEDate(dateWithoutEra);
  }

  // Handle ISO date strings (e.g., "0801-01-01T00:00:00.000Z", "1999-00-00T00:00:00.000Z")
  if (dateWithoutEra.includes('T') || dateWithoutEra.includes('Z')) {
    return formatISODateString(dateWithoutEra, cleanedDate);
  }

  // Handle standard date formats (YYYY-MM-DD, etc.)
  if (dateWithoutEra.includes('-')) {
    return formatStandardDate(dateWithoutEra, hasExplicitBCE);
  }

  // Year only format (e.g., "800", "1999", "42")
  return formatYearOnly(dateWithoutEra, hasExplicitBCE, cleanedDate);
}

// ============================================================================
// DATE VALIDATION
// ============================================================================

/**
 * Get month name from month number (1-12)
 */
function getMonthName(month: number): string {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  return months[month - 1] ?? 'Unknown';
}

/**
 * Get number of days in a specific month
 */
function getDaysInMonth(month: number): number {
  const daysInMonth = [
    DAYS_IN_LONG_MONTH, // January
    DAYS_IN_FEBRUARY, // February (leap year handled separately)
    DAYS_IN_LONG_MONTH, // March
    DAYS_IN_SHORT_MONTH, // April
    DAYS_IN_LONG_MONTH, // May
    DAYS_IN_SHORT_MONTH, // June
    DAYS_IN_LONG_MONTH, // July
    DAYS_IN_LONG_MONTH, // August
    DAYS_IN_SHORT_MONTH, // September
    DAYS_IN_LONG_MONTH, // October
    DAYS_IN_SHORT_MONTH, // November
    DAYS_IN_LONG_MONTH // December
  ];
  return daysInMonth[month - 1] ?? DAYS_IN_LONG_MONTH;
}

/**
 * Check if a year is a leap year (Gregorian calendar)
 */
function isLeapYear(year: number, era: 'BCE' | 'CE'): boolean {
  if (era === 'BCE') {
    // Simplified leap year for BCE (divisible by 4)
    return year % LEAP_YEAR_DIVISOR_4 === 0;
  }

  // For CE, use Gregorian rules if after 1582, otherwise use Julian rules
  if (year >= LEAP_YEAR_REFORM_YEAR) {
    return (
      (year % LEAP_YEAR_DIVISOR_4 === 0 && year % LEAP_YEAR_DIVISOR_100 !== 0) ||
      year % LEAP_YEAR_DIVISOR_400 === 0
    );
  }

  // Julian calendar: divisible by 4
  return year % LEAP_YEAR_DIVISOR_4 === 0;
}

/**
 * Validate year range
 */
function validateYear(year: number, era: 'BCE' | 'CE'): { isValid: boolean; error: string | null } {
  if (Number.isNaN(year) || year < 1) {
    return { isValid: false, error: 'Year must be a positive number' };
  }

  if (era === 'BCE' && year > MAX_BCE_YEAR) {
    return { isValid: false, error: 'BCE year seems unreasonably large (max 10,000 BCE)' };
  }

  if (era === 'CE' && year > new Date().getFullYear() + FUTURE_YEAR_BUFFER) {
    return { isValid: false, error: 'Year cannot be more than 10 years in the future' };
  }

  return { isValid: true, error: null };
}

/**
 * Validate month value
 */
function validateMonth(month: number | null): { isValid: boolean; error: string | null } {
  if (month != null && (month < MIN_MONTH || month > MAX_MONTH)) {
    return { isValid: false, error: 'Month must be between 1 and 12' };
  }
  return { isValid: true, error: null };
}

/**
 * Validate day value within the context of month and year
 */
function validateDay(
  day: number | null,
  month: number | null,
  year: number,
  era: 'BCE' | 'CE'
): { isValid: boolean; error: string | null } {
  if (day == null || month == null) {
    return { isValid: true, error: null };
  }

  if (day < MIN_DAY || day > MAX_DAY) {
    return { isValid: false, error: 'Day must be between 1 and 31' };
  }

  // Check day within month constraints
  if (month >= MIN_MONTH && month <= MAX_MONTH) {
    let daysInThisMonth = getDaysInMonth(month);

    // Apply leap year logic for February
    if (month === MONTH_FEBRUARY && isLeapYear(year, era)) {
      daysInThisMonth = DAYS_IN_FEBRUARY_LEAP;
    }

    if (day > daysInThisMonth) {
      const monthName = getMonthName(month);
      return {
        isValid: false,
        error: `${monthName} only has ${daysInThisMonth} days${month === 2 && era === 'CE' ? ` in ${year}` : ''}`
      };
    }
  }

  return { isValid: true, error: null };
}

/**
 * Validate date input with comprehensive checks
 */
export function validateDateInput(input: string): { isValid: boolean; error: string | null } {
  if (!input || input.trim() === '') {
    return { isValid: true, error: null }; // Empty dates are allowed
  }

  const parsed = parseDateInput(input);

  // Validate year
  const yearValidation = validateYear(parsed.year, parsed.era);
  if (!yearValidation.isValid) {
    return yearValidation;
  }

  // Validate month
  const monthValidation = validateMonth(parsed.month);
  if (!monthValidation.isValid) {
    return monthValidation;
  }

  // Validate day within month/year context
  const dayValidation = validateDay(parsed.day, parsed.month, parsed.year, parsed.era);
  if (!dayValidation.isValid) {
    return dayValidation;
  }

  return { isValid: true, error: null };
}

/**
 * Validate database date string format (for server-side validation)
 */
export function validateDatabaseDateFormat(
  dateStr: string
): { isValid: boolean; error: string | null } {
  if (!dateStr || dateStr.trim() === '') {
    return { isValid: true, error: null };
  }

  // Valid patterns: YYYY-MM-DD, YYYY-00-00, -YYYY-MM-DD, -YYYY-00-00
  const pattern = /^-?\d{1,4}-(0\d|1[0-2]|00)-(0\d|[12]\d|3[01]|00)$/;

  if (!pattern.test(dateStr)) {
    return {
      isValid: false,
      error: 'Date must be in format YYYY-MM-DD, YYYY-00-00, -YYYY-MM-DD, or -YYYY-00-00'
    };
  }

  const parts = dateStr.split('-');
  const isNegative = parts[0] === '';
  // After regex validation, we know these parts exist
  const yearStr = isNegative ? (parts[1] as string) : (parts[0] as string);
  const monthStr = isNegative ? (parts[2] as string) : (parts[1] as string);
  const dayStr = isNegative ? (parts[3] as string) : (parts[2] as string);
  const year = Number.parseInt(yearStr);
  const monthNum = Number.parseInt(monthStr);
  const dayNum = Number.parseInt(dayStr);

  // Validate year
  if (year < MIN_YEAR || year > MAX_YEAR) {
    return { isValid: false, error: 'Year must be between 1 and 99999' };
  }

  // Validate month (00 is allowed for year-only)
  if (monthNum > MAX_MONTH) {
    return { isValid: false, error: 'Month must be between 00-12' };
  }

  // Validate day (00 is allowed for month-only)
  if (dayNum > MAX_DAY) {
    return { isValid: false, error: 'Day must be between 00-31' };
  }

  // If month is 00, day must be 00
  if (monthNum === 0 && dayNum !== 0) {
    return { isValid: false, error: 'If month is 00 (unknown), day must also be 00' };
  }

  return { isValid: true, error: null };
}
