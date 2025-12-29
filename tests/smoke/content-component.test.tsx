/**
 * Smoke Test: Content Component
 *
 * Purpose: Verify the Content component renders without errors
 * Testing Level: Smoke (fast, minimal coverage)
 * Duration: < 1 second
 */

import { render, screen } from '@solidjs/testing-library';
import { describe, test, expect } from 'vitest';

import { Content } from '../../src/features/content/Content';
import type { ContentData } from '../../src/shared/types/content';

// Test constants
const TEST_ARTICLE_TITLE = 'Test Article';

describe('Content Component - Smoke Test', () => {
  // Minimal mock data for smoke test
  const mockContentData: ContentData = {
    id: 'test-content-1',
    title: TEST_ARTICLE_TITLE,
    type: 'article',
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  };

  test('renders content component with title', () => {
    // ✅ Critical: Component should render and display title
    const { getByText } = render(() => <Content item={mockContentData} />);
    expect(getByText(TEST_ARTICLE_TITLE)).toBeTruthy();
  });

  test('displays content title', () => {
    // ✅ Critical: Basic content should be visible
    render(() => <Content item={mockContentData} />);

    // Content title should be present in the document
    const titleElement = screen.queryByText(TEST_ARTICLE_TITLE);
    expect(titleElement).toBeTruthy();
  });

  test('renders with read-only mode', () => {
    // ✅ Critical: Read-only prop should render component
    const { getByText } = render(() => <Content item={mockContentData} readOnly={true} />);
    expect(getByText(TEST_ARTICLE_TITLE)).toBeTruthy();
  });

  test('renders with optional metadata', () => {
    // ✅ Critical: Optional fields should render correctly
    const richContentData: ContentData = {
      ...mockContentData,
      description: 'A test description',
      url: 'https://example.com',
      coverImage: 'https://example.com/image.jpg',
      publishedDate: new Date('2024-01-01'),
    };

    const { getByText } = render(() => <Content item={richContentData} />);
    expect(getByText(TEST_ARTICLE_TITLE)).toBeTruthy();
  });
});
