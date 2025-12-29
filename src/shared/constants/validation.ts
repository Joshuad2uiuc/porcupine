/**
 * Validation Constants
 *
 * Centralized validation rules for consistent data validation across the app.
 */

// Password validation
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MIN_PASSWORD_UPPERCASE = 1;
export const MIN_PASSWORD_LOWERCASE = 1;
export const MIN_PASSWORD_DIGITS = 1;
export const MIN_PASSWORD_SPECIAL_CHARS = 1;

// Username validation
export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 30;

// User profile field limits
export const MAX_NAME_LENGTH = 255;
export const MAX_HANDLE_LENGTH = 50;

// String length limits
export const MAX_TITLE_LENGTH = 500;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_AUTHOR_LENGTH = 255;
export const MAX_TAG_LENGTH = 50;
export const MAX_URL_LENGTH = 2048;
export const MAX_ISBN_LENGTH = 17; // ISBN-13 with hyphens
export const MAX_LIST_NAME_LENGTH = 100;
export const MAX_LIST_DESCRIPTION_LENGTH = 500;

// Array limits
export const MAX_TAGS_PER_ITEM = 20;
export const MAX_AUTHORS_PER_BOOK = 10;
export const MAX_BULK_IMPORT_SIZE = 1000;
export const MAX_SEARCH_RESULTS = 100;

// Pagination
export const DEFAULT_PAGE_SIZE = 20;
export const DEFAULT_OFFSET = 0;
export const MAX_PAGE_SIZE = 100;
export const MIN_PAGE_NUMBER = 1;
export const PROFILE_POSTS_LIMIT = 20; // Default limit for profile posts
export const PROFILE_STATUS_LIMIT = 50; // Default limit for profile status queries
export const READING_PREVIEW_ITEMS = 3; // Number of items to show in reading preview
export const READING_STATUS_FETCH_LIMIT = 5; // Number of items to fetch per status type for preview
export const SEARCH_CONTENT_USER_RATIO = 0.5; // 50/50 split for search results

// Rating and numeric limits
export const MIN_RATING = 0;
export const MAX_RATING = 5;
export const RATING_PRECISION = 0.5;

// Date validation
const FUTURE_YEARS_BUFFER = 5;
export const MIN_PUBLICATION_YEAR = 1000;
export const MAX_PUBLICATION_YEAR = new Date().getFullYear() + FUTURE_YEARS_BUFFER;

// Content validation
export const MIN_CONTENT_TITLE_LENGTH = 1;
export const MAX_CONTENT_TITLE_LENGTH = 500;
export const MIN_ISBN_LENGTH = 10; // ISBN-10
export const MAX_ISBN_CLEAN_LENGTH = 13; // ISBN-13 without hyphens

// URL and API limits
export const MAX_URL_PREVIEW_LENGTH = 150;
export const MAX_METADATA_FETCH_SIZE = 10000; // 10KB
export const AUTOCOMPLETE_MIN_SUGGESTIONS = 5;
export const AUTOCOMPLETE_VISIBLE_ITEMS = 8;

// Cryptography
export const BCRYPT_SALT_ROUNDS = 10;
export const RANDOM_BYTES_LENGTH = 32;
export const HEX_BASE = 16;

// Account lockout
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MINUTES = 15;
export const SECONDS_PER_MINUTE = 60;
export const MS_PER_SECOND = 1000;

// ISBN validation
export const ISBN_SEGMENT_1_LENGTH = 4;
export const ISBN_SEGMENT_2_LENGTH = 6;
export const ISBN_YEAR_SEGMENT_LENGTH = 4;
