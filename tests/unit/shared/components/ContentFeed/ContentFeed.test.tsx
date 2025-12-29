/**
 * ContentFeed Component Test Suite
 *
 * ESLint Disables:
 * - max-lines-per-function: Test suites contain many test cases in describe blocks
 */

/**
 * Unit Tests: ContentFeed Component
 *
 * Purpose: Test the main ContentFeed component rendering states
 * Testing Level: Unit (isolated component tests)
 * Duration: < 2 seconds
 */

import { render, screen } from '@solidjs/testing-library';
import { describe, test, expect, vi } from 'vitest';

import ContentFeed from '../../../../../src/shared/components/ContentFeed/ContentFeed';
import type { ContentData } from '../../../../../src/shared/types/content';

// ============================================================================
// TEST CONSTANTS
// ============================================================================

// String constants to avoid duplication (sonarjs/no-duplicate-string)
const LOADING_TEXT = 'Loading...';

// ============================================================================
// TEST DATA
// ============================================================================

const mockItems: ContentData[] = [
  {
    id: 'content-1',
    title: 'Test Article 1',
    type: 'article',
    author: { name: 'John Doe' },
    description: 'A test article',
    url: 'https://example.com/1',
    publishedDate: '2024-01-01',
    readingTime: 5,
    inLibrary: false,
    hasRead: false,
    wantToRead: false,
  },
  {
    id: 'content-2',
    title: 'Test Book',
    type: 'book',
    author: { name: 'Jane Smith' },
    description: 'A test book',
    coverImage: 'https://example.com/cover.jpg',
    publishedDate: '2023-06-15',
    pages: 300,
    inLibrary: true,
    hasRead: false,
    wantToRead: true,
  },
  {
    id: 'content-3',
    title: 'Test Paper',
    type: 'paper',
    author: { name: 'Dr. Research' },
    description: 'A research paper',
    url: 'https://example.com/paper.pdf',
    publishedDate: '2024-01-01',
    pages: 25,
    readingTime: 15,
    inLibrary: false,
    hasRead: true,
    wantToRead: false,
  },
];

// ============================================================================
// LOADING STATE TESTS
// ============================================================================

describe('ContentFeed - Loading State', () => {
  test('renders loading state when loading is true', () => {
    render(() => <ContentFeed items={[]} loading={true} />);

    expect(screen.getByText(LOADING_TEXT)).toBeDefined();
  });

  test('does not render content when loading', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        loading={true}
        renderItem={(item) => <div data-testid={`item-${item.id}`}>{item.title}</div>}
      />
    ));

    expect(screen.getByText(LOADING_TEXT)).toBeDefined();
    expect(screen.queryByTestId('item-content-1')).toBeNull();
  });

  test('does not render error when loading', () => {
    render(() => (
      <ContentFeed
        items={[]}
        loading={true}
        error="Test error"
      />
    ));

    expect(screen.getByText(LOADING_TEXT)).toBeDefined();
    expect(screen.queryByText('Test error')).toBeNull();
  });
});

// ============================================================================
// ERROR STATE TESTS
// ============================================================================

describe('ContentFeed - Error State', () => {
  test('renders error state when error is provided', () => {
    render(() => <ContentFeed items={[]} error="Failed to load content" />);

    expect(screen.getByText('Something went wrong')).toBeDefined();
    expect(screen.getByText('Failed to load content')).toBeDefined();
  });

  test('renders retry button when onRetry is provided', () => {
    const onRetry = vi.fn();
    render(() => (
      <ContentFeed
        items={[]}
        error="Test error"
        onRetry={onRetry}
      />
    ));

    const retryButton = screen.getByText('Try again');
    expect(retryButton).toBeDefined();
  });

  test('calls onRetry when retry button is clicked', async() => {
    const onRetry = vi.fn();
    render(() => (
      <ContentFeed
        items={[]}
        error="Test error"
        onRetry={onRetry}
      />
    ));

    const retryButton = screen.getByText('Try again');
    retryButton.click();

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('does not render retry button when onRetry is not provided', () => {
    render(() => (
      <ContentFeed
        items={[]}
        error="Test error"
      />
    ));

    expect(screen.queryByText('Try again')).toBeNull();
  });
});

// ============================================================================
// EMPTY STATE TESTS
// ============================================================================

describe('ContentFeed - Empty State', () => {
  test('renders default empty state when items is empty', () => {
    render(() => <ContentFeed items={[]} />);

    expect(screen.getByText('No content found')).toBeDefined();
    expect(screen.getByText('There is no content to display.')).toBeDefined();
  });

  test('renders custom empty state config', () => {
    render(() => (
      <ContentFeed
        items={[]}
        emptyState={{
          title: 'Your queue is empty',
          description: 'Add content to your reading queue',
        }}
      />
    ));

    expect(screen.getByText('Your queue is empty')).toBeDefined();
    expect(screen.getByText('Add content to your reading queue')).toBeDefined();
  });

  test('renders empty state action button when provided', () => {
    const onClick = vi.fn();
    render(() => (
      <ContentFeed
        items={[]}
        emptyState={{
          title: 'No items',
          description: 'Click below to add',
          action: {
            label: 'Add Content',
            onClick,
          },
        }}
      />
    ));

    const actionButton = screen.getByText('Add Content');
    expect(actionButton).toBeDefined();
  });

  test('calls action onClick when button is clicked', async() => {
    const onClick = vi.fn();
    render(() => (
      <ContentFeed
        items={[]}
        emptyState={{
          title: 'No items',
          action: {
            label: 'Add Content',
            onClick,
          },
        }}
      />
    ));

    const actionButton = screen.getByText('Add Content');
    actionButton.click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

// ============================================================================
// CONTENT RENDERING TESTS
// ============================================================================

describe('ContentFeed - Content Rendering', () => {
  test('renders items with custom renderer', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        renderItem={(item) => <div data-testid={`item-${item.id}`}>{item.title}</div>}
      />
    ));

    expect(screen.getByTestId('item-content-1')).toBeDefined();
    expect(screen.getByText('Test Article 1')).toBeDefined();
    expect(screen.getByTestId('item-content-2')).toBeDefined();
    expect(screen.getByText('Test Book')).toBeDefined();
    expect(screen.getByTestId('item-content-3')).toBeDefined();
    expect(screen.getByText('Test Paper')).toBeDefined();
  });

  test('renders items with default renderer when no renderItem provided', () => {
    render(() => <ContentFeed items={mockItems} />);

    // Default renderer shows title and type
    expect(screen.getByText('Test Article 1')).toBeDefined();
    expect(screen.getByText('Test Book')).toBeDefined();
    expect(screen.getByText('Test Paper')).toBeDefined();
  });

  test('passes index to renderItem function', () => {
    const renderItem = vi.fn((item: ContentData, index: number) => (
      <div data-testid={`item-${index}`}>{item.title}</div>
    ));

    render(() => (
      <ContentFeed
        items={mockItems}
        renderItem={renderItem}
      />
    ));

    expect(renderItem).toHaveBeenCalledWith(mockItems[0], 0);
    expect(renderItem).toHaveBeenCalledWith(mockItems[1], 1);
    expect(renderItem).toHaveBeenCalledWith(mockItems[2], 2);
  });

  test('renders content feed list container with data-testid', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    expect(screen.getByTestId('content-feed-list')).toBeDefined();
  });
});

// ============================================================================
// GAP SIZE TESTS
// ============================================================================

describe('ContentFeed - Gap Sizes', () => {
  test('applies default md gap class', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    const feedList = screen.getByTestId('content-feed-list');
    expect(feedList.className).toContain('gap-6');
  });

  test('applies sm gap class', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        gap="sm"
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    const feedList = screen.getByTestId('content-feed-list');
    expect(feedList.className).toContain('gap-4');
  });

  test('applies lg gap class', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        gap="lg"
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    const feedList = screen.getByTestId('content-feed-list');
    expect(feedList.className).toContain('gap-8');
  });
});

// ============================================================================
// CUSTOM CLASS TESTS
// ============================================================================

describe('ContentFeed - Custom Classes', () => {
  test('applies custom class to container', () => {
    const { container } = render(() => (
      <ContentFeed
        items={mockItems}
        class="custom-class"
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    const feedContainer = container.firstChild as HTMLElement;
    expect(feedContainer.className).toContain('custom-class');
  });
});

// ============================================================================
// STATE PRIORITY TESTS
// ============================================================================

describe('ContentFeed - State Priority', () => {
  test('loading takes priority over error', () => {
    render(() => (
      <ContentFeed
        items={[]}
        loading={true}
        error="Test error"
      />
    ));

    expect(screen.getByText(LOADING_TEXT)).toBeDefined();
    expect(screen.queryByText('Test error')).toBeNull();
    expect(screen.queryByText('Something went wrong')).toBeNull();
  });

  test('loading takes priority over content', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        loading={true}
        renderItem={(item) => <div data-testid={`item-${item.id}`}>{item.title}</div>}
      />
    ));

    expect(screen.getByText(LOADING_TEXT)).toBeDefined();
    expect(screen.queryByTestId('item-content-1')).toBeNull();
  });

  test('error takes priority over empty state', () => {
    render(() => (
      <ContentFeed
        items={[]}
        error="Test error"
        emptyState={{ title: 'Empty' }}
      />
    ));

    expect(screen.getByText('Test error')).toBeDefined();
    expect(screen.queryByText('Empty')).toBeNull();
  });

  test('error takes priority over content when both present', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        error="Test error"
        renderItem={(item) => <div data-testid={`item-${item.id}`}>{item.title}</div>}
      />
    ));

    expect(screen.getByText('Test error')).toBeDefined();
    expect(screen.queryByTestId('item-content-1')).toBeNull();
  });

  test('content takes priority over empty state when items exist', () => {
    render(() => (
      <ContentFeed
        items={mockItems}
        emptyState={{ title: 'Empty' }}
        renderItem={(item) => <div>{item.title}</div>}
      />
    ));

    expect(screen.getByText('Test Article 1')).toBeDefined();
    expect(screen.queryByText('Empty')).toBeNull();
  });
});
