/**
 * Submit validation helper for QuickCreatePost
 */

import { checkDomainAllowed } from './domainChecking';
import { validateInput, extractDomainFromUrl } from './inputValidation';

export interface SubmitValidationSuccess {
  isValid: true;
  inputUrl: string;
}

export interface SubmitValidationFailure {
  isValid: false;
  errorMessage: string;
  errorType: 'error' | 'warning' | 'info';
}

export type SubmitValidationResult = SubmitValidationSuccess | SubmitValidationFailure;

/**
 * Validates input and checks domain before submitting
 */
export async function validateBeforeSubmit(url: string): Promise<SubmitValidationResult> {
  const inputUrl = url.trim();
  const validation = validateInput(inputUrl);

  if (!validation.isValid) {
    return {
      isValid: false,
      errorMessage: validation.errorMessage ?? 'Invalid input',
      errorType: 'error'
    };
  }

  // Check domain for URLs only (not ISBNs)
  if (validation.isUrl) {
    const domainName = extractDomainFromUrl(inputUrl);
    const domainCheck = await checkDomainAllowed(domainName);

    if (domainCheck.shouldStop) {
      return {
        isValid: false,
        errorMessage: domainCheck.message ?? 'Domain check failed',
        errorType: domainCheck.messageType ?? 'error'
      };
    }
  }

  return {
    isValid: true,
    inputUrl
  };
}
