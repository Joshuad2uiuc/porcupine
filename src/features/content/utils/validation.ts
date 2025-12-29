// URL validation
export const validateUrl = (url: string): boolean => {
  if (!url) {
    return false;
  }
  if (typeof url !== 'string') {
    return false;
  }
  if (url.trim() === '') {
    return false;
  }
  new URL(url.trim());
  return true;
};

export const extractDomain = (url: string): string => {
  if (!url) {
    return '';
  }
  if (typeof url !== 'string') {
    return '';
  }
  if (url.trim() === '') {
    return '';
  }
  const urlObj = new URL(url.trim());
  return urlObj.hostname;
};

export const isDomainInAllowlist = (domain: string, allowlistedDomains?: string[]): boolean => {
  if (!allowlistedDomains || allowlistedDomains.length === 0) {
    return true;
  }
  return allowlistedDomains.some(allowedDomain =>
    domain === allowedDomain || domain.endsWith(`.${allowedDomain}`)
  );
};

// Date validation
export const formatDateInput = (value: string): string => {
  // Remove non-numeric characters
  const numericValue = value.replace(/\D/g, '');
  const YEAR_LENGTH = 4;
  const MONTH_START = 4;
  const MONTH_END = 6;
  const DAY_START = 6;
  const DAY_END = 8;

  // Add slashes at appropriate positions
  if (numericValue.length <= YEAR_LENGTH) {
    return numericValue;
  } else if (numericValue.length <= MONTH_END) {
    return `${numericValue.slice(0, YEAR_LENGTH)}/${numericValue.slice(YEAR_LENGTH)}`;
  } else {
    return `${numericValue.slice(0, YEAR_LENGTH)}/${numericValue.slice(MONTH_START, MONTH_END)}/${numericValue.slice(DAY_START, DAY_END)}`;
  }
};

// Helper function to validate date parts
function validateDateParts(yearStr: string, monthStr: string, dayStr: string): {
  isValid: boolean;
  year?: number;
  month?: number;
  day?: number;
} {
  const missingYear = !yearStr;
  const missingMonth = !monthStr;
  const missingDay = !dayStr;
  const hasMissingParts = missingYear || missingMonth;
  if (hasMissingParts || missingDay) {
    return { isValid: false };
  }

  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const day = Number.parseInt(dayStr, 10);

  const invalidYear = Number.isNaN(year);
  const invalidMonth = Number.isNaN(month);
  const invalidDay = Number.isNaN(day);
  const hasInvalidYearOrMonth = invalidYear || invalidMonth;
  if (hasInvalidYearOrMonth || invalidDay) {
    return { isValid: false };
  }

  return { isValid: true, year, month, day };
}

// Helper function to validate month
function isValidMonth(month: number): boolean {
  const MIN_MONTH = 1;
  const MAX_MONTH = 12;
  return month >= MIN_MONTH && month <= MAX_MONTH;
}

// Month constants
const JANUARY = 1;
const FEBRUARY = 2;
const MARCH = 3;
const APRIL = 4;
const MAY = 5;
const JUNE = 6;
const JULY = 7;
const AUGUST = 8;
const SEPTEMBER = 9;
const OCTOBER = 10;
const NOVEMBER = 11;
const DECEMBER = 12;

// Days in month constants
const DAYS_31 = 31;
const DAYS_30 = 30;
const DAYS_FEB_REGULAR = 28;
const DAYS_FEB_LEAP = 29;

// Helper function to get days in a month (handles leap year for February)
function getDaysInMonth(month: number, year: number): number | null {
  const MIN_MONTH = 1;
  const MAX_MONTH = 12;

  // Validate month is within valid range
  if (month < MIN_MONTH || month > MAX_MONTH) {
    return null;
  }

  // Define days per month using a Map for safe access
  const daysPerMonth = new Map<number, number>([
    [JANUARY, DAYS_31],
    [FEBRUARY, DAYS_FEB_REGULAR],
    [MARCH, DAYS_31],
    [APRIL, DAYS_30],
    [MAY, DAYS_31],
    [JUNE, DAYS_30],
    [JULY, DAYS_31],
    [AUGUST, DAYS_31],
    [SEPTEMBER, DAYS_30],
    [OCTOBER, DAYS_31],
    [NOVEMBER, DAYS_30],
    [DECEMBER, DAYS_31]
  ]);

  const LEAP_YEAR_DIVISOR_4 = 4;
  const LEAP_YEAR_DIVISOR_100 = 100;
  const LEAP_YEAR_DIVISOR_400 = 400;

  // Check for leap year (for February)
  if (month === FEBRUARY) {
    const yearDivisibleBy4 = year % LEAP_YEAR_DIVISOR_4 === 0;
    const yearDivisibleBy100 = year % LEAP_YEAR_DIVISOR_100 !== 0;
    const yearDivisibleBy400 = year % LEAP_YEAR_DIVISOR_400 === 0;
    const isLeapYear = (yearDivisibleBy4 && yearDivisibleBy100) || yearDivisibleBy400;

    if (isLeapYear) {
      return DAYS_FEB_LEAP;
    }
  }

  const days = daysPerMonth.get(month);
  return days ?? null;
}

// Helper function to validate day
function isValidDay(day: number, month: number, year: number): boolean {
  const MIN_DAY = 1;

  const maxDaysInMonth = getDaysInMonth(month, year);
  return maxDaysInMonth !== null && day >= MIN_DAY && day <= maxDaysInMonth;
}

// Helper function to validate year range
function isValidYearRange(year: number): boolean {
  const MIN_YEAR = 0;
  const MAX_YEARS_IN_FUTURE = 5;
  const currentYear = new Date().getFullYear();
  const maxYear = currentYear + MAX_YEARS_IN_FUTURE;
  return year > MIN_YEAR && year <= maxYear;
}

export const isValidDateFormat = (dateString: string): boolean => {
  const DATE_REGEX = /^\d{4}\/\d{2}\/\d{2}$/u;
  const EXPECTED_PARTS = 3;
  if (!DATE_REGEX.test(dateString)) {
    return false;
  }

  const dateParts = dateString.split('/');
  if (dateParts.length !== EXPECTED_PARTS) {
    return false;
  }

  const [yearStr, monthStr, dayStr] = dateParts;
  const partsValidation = validateDateParts(yearStr ?? '', monthStr ?? '', dayStr ?? '');
  const missingYear = partsValidation.year == null;
  const missingMonth = partsValidation.month == null;
  const missingDay = partsValidation.day == null;
  const hasMissingYearOrMonth = missingYear || missingMonth;
  const hasInvalidParts = hasMissingYearOrMonth || missingDay;
  if (!partsValidation.isValid || hasInvalidParts) {
    return false;
  }

  // At this point, we know year, month, and day are defined
  const year = partsValidation.year as number;
  const month = partsValidation.month as number;
  const day = partsValidation.day as number;

  if (!isValidMonth(month)) {
    return false;
  }

  if (!isValidDay(day, month, year)) {
    return false;
  }

  return isValidYearRange(year);
};



// Year validation
export const isValidYear = (year: string): boolean => {
  const MIN_YEAR = 1000;
  const MAX_YEARS_IN_FUTURE = 5;
  const YEAR_REGEX = /^\d{4}$/;
  const yearNum = Number.parseInt(year);
  const currentYear = new Date().getFullYear();
  const maxYear = currentYear + MAX_YEARS_IN_FUTURE;
  return YEAR_REGEX.test(year) && yearNum >= MIN_YEAR && yearNum <= maxYear;
};

// Number validation
export const isPositiveNumber = (value: number | null): boolean => {
  return value === null || value >= 0;
};

// String validation
export const isValidLength = (value: string, min: number, max: number): boolean => {
  const trimmed = value.trim();
  return trimmed.length >= min && trimmed.length <= max;
};

export const isRequired = (value: string | unknown[] | undefined): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return false;
};

// Field-specific validation
export interface ValidationError {
  field: string;
  message: string;
}

export type ValidationResult = string | null;

// Validation rules for content types
export const VALIDATION_RULES = {
  title: {
    required: true,
    minLength: 3,
    maxLength: 500
  },
  authors: {
    required: true,
    minCount: 1
  },
  article: {
    domain: {
      required: true
    }
  },
  book: {
    publisher: {
      required: false
    }
  },
  paper: {
    journal: {
      required: true
    }
  }
};

// Validation messages
export const VALIDATION_MESSAGES = {
  required: (field: string) => `${field} is required`,
  minLength: (field: string, length: number) => `${field} must be at least ${length} characters long`,
  maxLength: (field: string, length: number) => `${field} must be less than ${length} characters`,
  minCount: (field: string, count: number) => `At least ${count} ${field} ${count === 1 ? 'is' : 'are'} required`,
  invalidFormat: (field: string) => `Invalid ${field} format`,
  invalidDate: () => 'Please enter a valid date (not more than 5 years in the future)',
  negative: (field: string) => `${field} cannot be negative`,
  invalidUrl: () => 'Please enter a valid URL',
  domainNotAllowed: () => 'This domain is not allowed'
};
