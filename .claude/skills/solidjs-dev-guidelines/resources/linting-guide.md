# Linting and Code Quality Standards

## Overview

Porcupine Web uses a comprehensive linting setup with ESLint to maintain code quality, security, and accessibility standards.

---

## Linting Commands

### Basic Linting

```bash
# Run linter (check for issues)
npm run lint

# Auto-fix issues
npm run lint:fix
```

### Enhanced Linting

```bash
# Run all linting checks (stricter rules)
npm run lint:enhanced

# Auto-fix enhanced issues
npm run lint:enhanced:fix
```

### Specific Linting Tasks

```bash
# Security-focused linting
npm run lint:security

# Accessibility linting
npm run lint:a11y

# Import organization
npm run lint:imports

# Tailwind pattern enforcement
npm run lint:patterns
```

### TypeScript Checking

```bash
# Type checking (separate from linting)
npm run typecheck
```

---

## Key Linting Rules

### 1. No console.log in Production

```typescript
// ❌ WRONG - console.log in code
const fetchData = async () => {
    console.log('Fetching data...');  // Linter error
    const data = await api.getData();
    return data;
};

// ✅ CORRECT - Use proper logging utility
import { logger } from '~/shared/utils/logger';

const fetchData = async () => {
    logger.debug('Fetching data...');  // Proper logging
    const data = await api.getData();
    return data;
};

// ✅ ALSO CORRECT - Remove before committing
const fetchData = async () => {
    const data = await api.getData();
    return data;
};
```

**Rule:** `no-console`
**Why:** Console logs clutter production code and can leak sensitive information

---

### 2. Promise Handling

```typescript
// ❌ WRONG - Floating promise (not awaited or handled)
const MyComponent: Component = () => {
    const handleClick = () => {
        api.saveData({ foo: 'bar' });  // Linter error: floating promise
    };

    return <button onClick={handleClick}>Save</button>;
};

// ✅ CORRECT - Await the promise
const MyComponent: Component = () => {
    const handleClick = async () => {
        await api.saveData({ foo: 'bar' });
    };

    return <button onClick={handleClick}>Save</button>;
};

// ✅ ALSO CORRECT - Explicitly handle promise
const MyComponent: Component = () => {
    const handleClick = () => {
        api.saveData({ foo: 'bar' }).catch(err => {
            console.error('Save failed:', err);
        });
    };

    return <button onClick={handleClick}>Save</button>;
};

// ✅ ALSO CORRECT - Use void if intentionally fire-and-forget
const MyComponent: Component = () => {
    const handleClick = () => {
        void api.saveData({ foo: 'bar' });
    };

    return <button onClick={handleClick}>Save</button>;
};
```

**Rule:** `@typescript-eslint/no-floating-promises`
**Why:** Unhandled promises can cause silent failures and bugs

---

### 3. No Magic Numbers

```typescript
// ❌ WRONG - Magic numbers
const ITEMS_PER_PAGE = 20;
if (items.length > 100) {  // Linter error: magic number
    return items.slice(0, 20);  // Linter error: magic number
}

// ✅ CORRECT - Named constants
const ITEMS_PER_PAGE = 20;
const MAX_ITEMS_TO_DISPLAY = 100;

if (items.length > MAX_ITEMS_TO_DISPLAY) {
    return items.slice(0, ITEMS_PER_PAGE);
}
```

**Rule:** `no-magic-numbers`
**Why:** Named constants improve readability and maintainability

**Exceptions:** 0, 1, -1 are allowed (common indices and flags)

---

### 4. Line Length Limit

```typescript
// ❌ WRONG - Line too long (>150 characters)
const reallyLongVariableName = await api.fetchDataWithAVeryLongFunctionNameThatExceedsTheLineLengthLimitAndShouldBeRefactored(param1, param2, param3);

// ✅ CORRECT - Break into multiple lines
const reallyLongVariableName = await api.fetchDataWithAVeryLongFunctionName(
    param1,
    param2,
    param3
);

// ✅ ALSO CORRECT - Extract to variable
const fetchData = api.fetchDataWithAVeryLongFunctionName;
const reallyLongVariableName = await fetchData(param1, param2, param3);
```

**Rule:** `max-len` (150 characters)
**Why:** Improves readability and code maintainability

---

### 5. No Undefined Usage

```typescript
// ❌ WRONG - Direct undefined check
if (value === undefined) {  // Linter warning
    return null;
}

// ✅ CORRECT - Use typeof or nullish check
if (typeof value === 'undefined') {
    return null;
}

// ✅ ALSO CORRECT - Nullish coalescing
const result = value ?? defaultValue;
```

**Rule:** `no-undefined`
**Why:** Encourages more explicit null checking patterns

---

### 6. Tailwind Pattern Enforcement

```typescript
// ❌ WRONG - Non-standard button styling
<button class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
    Click me
</button>

// ✅ CORRECT - Use pattern classes
<button class="btn-primary">
    Click me
</button>

// ❌ WRONG - Inconsistent card styling
<div class="p-6 bg-white shadow rounded">
    Content
</div>

// ✅ CORRECT - Use pattern classes
<div class="card-base">
    Content
</div>
```

**Custom Rule:** `tailwind-patterns` (project-specific)
**Pattern Classes:** `btn-primary`, `btn-secondary`, `btn-danger`, `card-base`, `input-base`
**Location:** `src/shared/styles/tailwind-patterns`
**Why:** Ensures consistent styling across the application

---

## Security Linting

### Security-Focused Rules

```bash
npm run lint:security
```

**Checks for:**
- Unsafe regex patterns
- Potential XSS vulnerabilities
- Insecure randomness
- Hardcoded secrets
- Unsafe external resource loading

**Example:**

```typescript
// ❌ WRONG - Potential XSS
const UserContent: Component<{ html: string }> = (props) => {
    return <div innerHTML={props.html} />;  // Security warning
};

// ✅ CORRECT - Sanitize first
import DOMPurify from 'dompurify';

const UserContent: Component<{ html: string }> = (props) => {
    const sanitized = DOMPurify.sanitize(props.html);
    return <div innerHTML={sanitized} />;
};
```

---

## Accessibility Linting

### A11y Rules

```bash
npm run lint:a11y
```

**Checks for:**
- Missing alt text on images
- Incorrect ARIA attributes
- Missing form labels
- Keyboard navigation issues
- Color contrast issues

**Examples:**

```typescript
// ❌ WRONG - No alt text
<img src="/book.jpg" />

// ✅ CORRECT - Alt text provided
<img src="/book.jpg" alt="Cover of The Great Gatsby" />

// ❌ WRONG - Button with div
<div onClick={handleClick}>Click me</div>

// ✅ CORRECT - Proper button
<button onClick={handleClick}>Click me</button>

// ❌ WRONG - Input without label
<input type="text" name="email" />

// ✅ CORRECT - Input with label
<label for="email">Email</label>
<input type="text" name="email" id="email" />
```

---

## Import Organization

### Auto-Fix Import Order

```bash
npm run lint:imports
```

**Import Order:**
1. External dependencies (solid-js, @solidjs/router)
2. Internal absolute imports (~/)
3. Internal relative imports (../, ./)
4. Type imports

**Example:**

```typescript
// ✅ CORRECT - Properly organized
import { Component, createSignal } from 'solid-js';
import { A } from '@solidjs/router';

import { useStore } from '~/shared/stores/contentStore';
import { Button } from '~/shared/components/Button';

import { ContentCard } from '../components/ContentCard';
import { useContentActions } from '../hooks/useContentActions';

import type { Content } from '~/shared/types';
import type { LibraryItem } from './types';
```

---

## TypeScript Strict Mode

### Type Safety Rules

```typescript
// ❌ WRONG - Using 'any'
const processData = (data: any) => {  // Linter error
    return data.map((item: any) => item.value);  // Linter error
};

// ✅ CORRECT - Proper typing
const processData = (data: DataItem[]) => {
    return data.map((item) => item.value);
};

// ❌ WRONG - Implicit any
const handleChange = (e) => {  // Linter error: implicit any
    setValue(e.target.value);
};

// ✅ CORRECT - Explicit type
import type { JSX } from 'solid-js';

const handleChange: JSX.EventHandler<HTMLInputElement, Event> = (e) => {
    setValue(e.currentTarget.value);
};
```

**Rules:**
- `@typescript-eslint/no-explicit-any` - No `any` types
- `@typescript-eslint/explicit-function-return-type` - Explicit return types
- `@typescript-eslint/no-unsafe-*` - Prevent unsafe type operations

---

## Pre-Commit Checklist

Before committing code, run:

```bash
# 1. Fix linting issues
npm run lint:fix

# 2. Check enhanced linting
npm run lint:enhanced

# 3. Type check
npm run typecheck

# 4. Run tests (if applicable)
npm test

# 5. Format code (if using prettier)
npm run format
```

---

## Disabling Rules (Use Sparingly!)

### When Necessary

```typescript
// Disable for single line
// eslint-disable-next-line no-console
console.log('Debug info');

// Disable for block
/* eslint-disable @typescript-eslint/no-explicit-any */
function legacyCode(data: any) {
    // Third-party integration requiring any
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// Disable for file (last resort!)
/* eslint-disable no-magic-numbers */
// File with many constants...
```

**Guidelines:**
- ⚠️ Add a comment explaining WHY
- ⚠️ Keep scope as narrow as possible
- ⚠️ File-level disables require team review
- ⚠️ Never disable security rules

---

## ESLint Configuration

The project uses:
- **ESLint 9+** - Latest ESLint version
- **Flat Config** - Modern `eslint.config.js` format
- **TypeScript ESLint** - Type-aware linting
- **Custom Plugins** - Project-specific rules (tailwind-patterns)

**Location:** `/eslint.config.js`

---

## Common Linting Errors and Fixes

### Error: "console.log is not allowed"

**Fix:** Remove or use logger utility

### Error: "Promise returned is ignored"

**Fix:** Add `await` or `.catch()` or `void` keyword

### Error: "Magic number '10' detected"

**Fix:** Create named constant: `const PAGE_SIZE = 10;`

### Error: "Line exceeds 150 characters"

**Fix:** Break into multiple lines

### Error: "Use 'btn-primary' pattern instead"

**Fix:** Replace inline Tailwind with pattern class

---

## Benefits of Linting

1. **Consistency** - Code looks uniform across the codebase
2. **Security** - Catches potential vulnerabilities early
3. **Accessibility** - Ensures inclusive user experience
4. **Maintainability** - Easier to read and modify code
5. **Fewer Bugs** - Catches common mistakes before runtime
6. **Team Alignment** - Everyone follows same standards

---

## Related Resources

- [TypeScript Standards](typescript-standards.md) - Type safety best practices
- [Performance](performance.md) - Performance optimization patterns
- [Complete Examples](complete-examples.md) - See linting in action
