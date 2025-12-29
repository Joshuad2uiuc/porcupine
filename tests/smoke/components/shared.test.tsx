/**
 * Smoke Tests: Shared Components
 *
 * Purpose: Verify simple, self-contained shared components render without errors
 * Testing Level: Smoke (fast, minimal coverage)
 * Duration: < 1 second
 *
 * Components Tested (10 total):
 * 1. Badge - Simple status badge with variants
 * 2. Button - Button component with icons and variants
 * 3. Card - Basic card container
 * 4. CardHeader - Card header section
 * 5. CardContent - Card content section
 * 6. CardFooter - Card footer section
 * 7. Icon - SVG icon display component
 * 8. Input - Form input with label and error states
 * 9. Select - Dropdown select component
 * 10. PasswordStrengthIndicator - Password strength visualization
 *
 * Selection Criteria:
 * - Self-contained with minimal dependencies
 * - No router context required
 * - Simple prop interfaces
 * - Reusable UI primitives
 * - Fast rendering (< 50ms each)
 *
 * Components Excluded:
 * - Toast: Uses createEffect and timers (better for integration tests)
 * - HydrationSafeInput: Uses onMount and complex hydration logic
 * - ErrorBoundary: Uses router navigation (requires context)
 * - PasswordField: Too simple, covered by Input tests
 * - Auth components: Require router and server actions (Phase 3)
 * - Layout components: Require router context (Phase 3)
 */

import { render } from '@solidjs/testing-library';
import { describe, test, expect } from 'vitest';

import Badge from '~/shared/components/Badge';
import Button from '~/shared/components/Button';
import Card, { CardHeader, CardContent, CardFooter } from '~/shared/components/Card';
import Icon from '~/shared/components/Icon';
import Input from '~/shared/components/Input';
import PasswordStrengthIndicator from '~/shared/components/PasswordChangeForm/PasswordStrengthIndicator';
import Select from '~/shared/components/Select';

// Test constants
const TEST_ID = 'test-input';

describe('Badge - Smoke Test', () => {
  test('renders badge with text', () => {
    const { getByText } = render(() => <Badge>Test Badge</Badge>);
    expect(getByText('Test Badge')).toBeTruthy();
  });

  test('renders with variant prop', () => {
    const { getByText } = render(() => <Badge variant="success">Success</Badge>);
    expect(getByText('Success')).toBeTruthy();
  });

  test('renders with size prop', () => {
    const { getByText } = render(() => <Badge size="sm">Small</Badge>);
    expect(getByText('Small')).toBeTruthy();
  });
});

describe('Button - Smoke Test', () => {
  test('renders button with text', () => {
    const { getByText } = render(() => <Button>Click Me</Button>);
    expect(getByText('Click Me')).toBeTruthy();
  });

  test('renders with variant prop', () => {
    const { getByText } = render(() => <Button variant="primary">Primary</Button>);
    expect(getByText('Primary')).toBeTruthy();
  });

  test('renders with size prop', () => {
    const { getByText } = render(() => <Button size="lg">Large Button</Button>);
    expect(getByText('Large Button')).toBeTruthy();
  });

  test('renders with icon prop', () => {
    const { getByText } = render(() => <Button icon="house">Home</Button>);
    expect(getByText('Home')).toBeTruthy();
  });

  test('renders icon-only button', () => {
    const { container } = render(() => <Button icon="house" />);
    expect(container.querySelector('button')).toBeTruthy();
  });
});

describe('Card - Smoke Test', () => {
  test('renders card with content', () => {
    const { getByText } = render(() => <Card><div>Card Content</div></Card>);
    expect(getByText('Card Content')).toBeTruthy();
  });

  test('renders with hoverable prop', () => {
    const { getByText } = render(() => <Card hoverable><div>Hoverable Card</div></Card>);
    expect(getByText('Hoverable Card')).toBeTruthy();
  });

  test('renders with padded=false', () => {
    const { getByText } = render(() => <Card padded={false}><div>No Padding</div></Card>);
    expect(getByText('No Padding')).toBeTruthy();
  });
});

describe('CardHeader - Smoke Test', () => {
  test('renders card header with content', () => {
    const { getByText } = render(() => <CardHeader><h2>Header</h2></CardHeader>);
    expect(getByText('Header')).toBeTruthy();
  });
});

describe('CardContent - Smoke Test', () => {
  test('renders card content section', () => {
    const { getByText } = render(() => <CardContent><p>Content</p></CardContent>);
    expect(getByText('Content')).toBeTruthy();
  });
});

describe('CardFooter - Smoke Test', () => {
  test('renders card footer with content', () => {
    const { getByText } = render(() => <CardFooter><button>Action</button></CardFooter>);
    expect(getByText('Action')).toBeTruthy();
  });
});

describe('Icon - Smoke Test', () => {
  test('renders icon element', () => {
    const { container } = render(() => <Icon name="house" />);
    // Icon component renders, verify container has content
    expect(container.firstChild).toBeTruthy();
  });

  test('renders with size prop', () => {
    const { container } = render(() => <Icon name="books" size={32} />);
    expect(container.firstChild).toBeTruthy();
  });

  test('renders with color prop', () => {
    const { container } = render(() => <Icon name="user" color="#3b82f6" />);
    expect(container.firstChild).toBeTruthy();
  });

  test('renders with invertInDarkMode=false', () => {
    const { container } = render(() => <Icon name="house" invertInDarkMode={false} />);
    expect(container.firstChild).toBeTruthy();
  });
});

describe('Input - Smoke Test', () => {
  test('renders input element', () => {
    const { container } = render(() => <Input id={TEST_ID} />);
    expect(container.querySelector('input')).toBeTruthy();
  });

  test('renders with label', () => {
    const { getByLabelText } = render(() => <Input id={TEST_ID} label="Email" />);
    expect(getByLabelText('Email')).toBeTruthy();
  });

  test('renders with error', () => {
    const { getByText } = render(() => <Input id={TEST_ID} error="Invalid email" />);
    expect(getByText('Invalid email')).toBeTruthy();
  });

  test('renders with helper text', () => {
    const { getByText } = render(() => <Input id={TEST_ID} helperText="Enter your email address" />);
    expect(getByText('Enter your email address')).toBeTruthy();
  });

  test('renders with left icon', () => {
    const { container } = render(() => <Input id={TEST_ID} leftIcon="magnifying-glass" />);
    expect(container.querySelector('input')).toBeTruthy();
  });

  test('renders with right icon', () => {
    const { container } = render(() => <Input id={TEST_ID} rightIcon="eye" />);
    expect(container.querySelector('input')).toBeTruthy();
  });

  test('renders with fullWidth prop', () => {
    const { container } = render(() => <Input id={TEST_ID} fullWidth />);
    expect(container.querySelector('input')).toBeTruthy();
  });
});

describe('Select - Smoke Test', () => {
  const mockOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' }
  ];

  test('renders select element', () => {
    const { container } = render(() => <Select options={mockOptions} />);
    expect(container.querySelector('select')).toBeTruthy();
  });

  test('renders with label', () => {
    const { getByLabelText } = render(() => <Select options={mockOptions} label="Choose an option" />);
    expect(getByLabelText('Choose an option')).toBeTruthy();
  });

  test('renders with placeholder', () => {
    const { getByText } = render(() => <Select options={mockOptions} placeholder="Select..." />);
    expect(getByText('Select...')).toBeTruthy();
  });

  test('renders with error', () => {
    const { getByText } = render(() => <Select options={mockOptions} error="Selection required" />);
    expect(getByText('Selection required')).toBeTruthy();
  });

  test('renders with value prop', () => {
    const { container } = render(() => <Select options={mockOptions} value="option2" />);
    expect(container.querySelector('select')).toBeTruthy();
  });

  test('renders with disabled prop', () => {
    const { container } = render(() => <Select options={mockOptions} disabled />);
    const select = container.querySelector('select');
    expect(select).toBeTruthy();
    expect(select).toHaveProperty('disabled', true);
  });

  test('renders with required prop', () => {
    const { container } = render(() => <Select options={mockOptions} required />);
    const select = container.querySelector('select');
    expect(select).toBeTruthy();
    expect(select).toHaveProperty('required', true);
  });
});

describe('PasswordStrengthIndicator - Smoke Test', () => {
  test('renders weak password strength', () => {
    const { getByText } = render(() => (
      <PasswordStrengthIndicator
        strength={{ score: 1, label: 'Weak', color: 'red' }}
      />
    ));
    expect(getByText('Weak')).toBeTruthy();
  });

  test('renders medium password strength', () => {
    const { getByText } = render(() => (
      <PasswordStrengthIndicator
        strength={{ score: 3, label: 'Medium', color: 'yellow' }}
      />
    ));
    expect(getByText('Medium')).toBeTruthy();
  });

  test('renders strong password strength', () => {
    const { getByText } = render(() => (
      <PasswordStrengthIndicator
        strength={{ score: 5, label: 'Strong', color: 'green' }}
      />
    ));
    expect(getByText('Strong')).toBeTruthy();
  });
});
