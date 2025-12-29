/**
 * Form interaction helpers for E2E tests
 *
 * SolidJS uses fine-grained reactivity with controlled inputs that require
 * special handling during hydration. These helpers ensure form interactions
 * work correctly with SolidJS's HydrationSafeInput component.
 */

import type { Page, Locator } from '@playwright/test';

/**
 * Fill a form input field with SolidJS hydration-safe approach
 *
 * SolidJS HydrationSafeInput requires the input event to fire properly.
 * This helper clicks the field first to ensure focus and proper event handling.
 */
export async function fillInput(input: Locator, value: string): Promise<void> {
  await input.click();
  await input.fill(value);
}

/**
 * Fill multiple form fields with SolidJS-safe approach
 *
 * @param page - Playwright page instance
 * @param fields - Array of { selector, value } pairs
 */
export async function fillFormFields(
  page: Page,
  fields: Array<{ selector: string; value: string }>
): Promise<void> {
  for (const field of fields) {
    const input = page.locator(field.selector);
    await fillInput(input, field.value);
  }
}

/**
 * Submit a form and wait for response
 *
 * @param submitButton - The submit button locator
 * @param waitForSelector - Optional selector to wait for after submission
 */
export async function submitForm(
  page: Page,
  submitButtonSelector: string = 'button[type="submit"]',
  waitForSelector?: string
): Promise<void> {
  const submitButton = page.locator(submitButtonSelector);
  await submitButton.click();

  if (waitForSelector) {
    await page.waitForSelector(waitForSelector, { timeout: 10000 });
  }
}
