/**
 * Input validation utilities for QuickCreatePost
 */

export interface ValidationResult {
  isValid: boolean;
  isUrl: boolean;
  isISBN: boolean;
  errorMessage?: string;
}

/**
 * Validates and classifies user input (URL or ISBN)
 */
export function validateInput(input: string): ValidationResult {
  const trimmedInput = input.trim();

  if (!trimmedInput) {
    return {
      isValid: false,
      isUrl: false,
      isISBN: false,
      errorMessage: 'Please enter a URL or ISBN'
    };
  }

  const isUrl = trimmedInput.includes('://') || trimmedInput.startsWith('http');
  const looksLikeISBN = /^[\d\s-xX]{10,17}$/.test(trimmedInput.replace(/\s/g, ''));

  if (!isUrl && !looksLikeISBN) {
    return {
      isValid: false,
      isUrl: false,
      isISBN: false,
      errorMessage: 'Please enter a valid URL or ISBN'
    };
  }

  return {
    isValid: true,
    isUrl,
    isISBN: looksLikeISBN,
  };
}

/**
 * Extracts domain name from URL
 */
export function extractDomainFromUrl(url: string): string {
  return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
}
