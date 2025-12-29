---
name: solidjs-dev-guidelines
description: Frontend development guidelines for SolidJS/SolidStart applications with TypeScript. Modern patterns including fine-grained reactivity, Suspense, file organization with features directory, TailwindCSS styling, Zustand state management, performance optimization, TypeScript best practices, and linting standards. Use when creating components, pages, features, handling state, styling, routing, or working with frontend code.
---

# SolidJS Development Guidelines

## Purpose

Comprehensive guide for modern SolidJS development in the Porcupine Web project, emphasizing fine-grained reactivity, Suspense boundaries, proper file organization, and performance optimization.

## When to Use This Skill

- Creating new components or pages
- Building new features
- Managing state with Zustand + Immer
- Setting up routing with SolidStart
- Styling components with TailwindCSS
- Performance optimization
- Organizing frontend code
- TypeScript and linting best practices

---

## Quick Start

### New Component Checklist

Creating a component? Follow this checklist:

- [ ] Use `Component<Props>` type from `solid-js`
- [ ] Leverage fine-grained reactivity (signals, createMemo, createEffect)
- [ ] Wrap async data in `<Suspense>` boundaries
- [ ] Use Zustand store selectors for global state
- [ ] Import from relative paths or `~/` alias
- [ ] Use TailwindCSS utility classes for styling
- [ ] Extract reusable patterns to custom hooks
- [ ] Default export at bottom
- [ ] Avoid unnecessary reactivity overhead
- [ ] Use `createSignal` for local component state

### New Feature Checklist

Creating a feature? Set up this structure:

- [ ] Create `src/features/{feature-name}/` directory
- [ ] Create subdirectories: `components/`, `hooks/`, `services/`, `types/`
- [ ] Create service file if needed: `services/{feature}Service.ts`
- [ ] Set up TypeScript types in `types/`
- [ ] Create route in `src/routes/{feature-name}/index.tsx` or `.tsx`
- [ ] Add Zustand store actions if managing global state
- [ ] Use Suspense boundaries for async operations
- [ ] Export public API from feature `index.ts`

---

## Import Aliases Quick Reference

| Alias | Resolves To | Example |
|-------|-------------|---------|
| `~/` | `src/` | `import { db } from '~/lib/db'` |
| Relative | Same feature | `import { Button } from '../components/Button'` |

---

## Common Imports Cheatsheet

```typescript
// SolidJS Core
import { Component, createSignal, createMemo, createEffect, Show, For, Suspense } from 'solid-js';
import { createStore } from 'solid-js/store';

// SolidStart
import { A } from '@solidjs/router';
import { createAsync, action, useAction } from '@solidjs/router';

// State Management
import { useStore } from '~/shared/stores/contentStore';

// Types
import type { Content, LibraryItem } from '~/shared/types';

// Components
import { Button } from '~/shared/components/Button';
import { Icon } from '~/shared/components/Icon';

// Utils
import { formatDate } from '~/shared/utils/dateUtils';
```

---

## Topic Guides

### 🎨 Component Patterns

**Modern SolidJS components use:**
- `Component<Props>` type for type safety
- Fine-grained reactivity (signals, memos, effects)
- `Suspense` for async data boundaries
- Named const + default export pattern

**Key Concepts:**
- Signals for reactive state: `const [count, setCount] = createSignal(0)`
- Memos for derived values: `const doubled = createMemo(() => count() * 2)`
- Effects for side effects: `createEffect(() => console.log(count()))`
- Component structure: Props → Signals → Memos → Effects → Render → Export

**[📖 Complete Guide: resources/component-patterns.md](resources/component-patterns.md)**

---

### 📊 Data Fetching & State

**SolidStart Data Fetching:**
- Use `createAsync` for server data fetching
- Use `action` for mutations
- Wrap in `Suspense` boundaries
- Type-safe with generics

**Zustand State Management:**
- Global store: `src/shared/stores/contentStore.ts`
- Immer middleware for immutable updates
- Granular selectors to prevent re-renders
- Actions for state mutations

**[📖 Complete Guide: resources/data-and-state.md](resources/data-and-state.md)**

---

### 📁 File Organization

**features/ vs shared/:**
- `features/`: Domain-specific (content, library, lists, queue)
- `shared/`: Truly reusable (components, hooks, utils, stores)

**Feature Subdirectories:**
```
features/
  my-feature/
    components/   # Feature components
    hooks/        # Custom hooks
    services/     # Business logic
    types/        # TypeScript types
```

**[📖 Complete Guide: resources/file-organization.md](resources/file-organization.md)**

---

### 🎨 Styling with TailwindCSS

**Primary Method:**
- Use Tailwind utility classes in `class` prop
- Custom patterns in `src/shared/styles/tailwind-patterns`
- Dark mode via `dark:` prefix (class-based)
- Responsive via breakpoints: `sm:`, `md:`, `lg:`, `xl:`

**Tailwind Patterns:**
```typescript
// Use reusable pattern classes
<div class="card-base">  // From tailwind-patterns
<button class="btn-primary">
```

**[📖 Complete Guide: resources/styling-guide.md](resources/styling-guide.md)**

---

### 🛣️ Routing with SolidStart

**File-Based Routing:**
- Directory: `src/routes/my-route.tsx` or `src/routes/my-route/index.tsx`
- Dynamic routes: `[id].tsx`
- Use `A` component for navigation
- Server functions for data loading

**Example:**
```typescript
import { A } from '@solidjs/router';
import { createAsync } from '@solidjs/router';

export default function MyRoute() {
    const data = createAsync(() => fetchData());

    return (
        <div>
            <A href="/home">Home</A>
            <Suspense fallback={<div>Loading...</div>}>
                <Content data={data()} />
            </Suspense>
        </div>
    );
}
```

**[📖 Complete Guide: resources/routing-guide.md](resources/routing-guide.md)**

---

### ⏳ Loading & Error States

**CRITICAL RULE: Use Suspense Boundaries**

```typescript
// ✅ ALWAYS - Proper loading state
<Suspense fallback={<LoadingSpinner />}>
    <AsyncContent />
</Suspense>

// ✅ Error boundaries
<ErrorBoundary fallback={(err) => <Error error={err} />}>
    <Content />
</ErrorBoundary>
```

**Why:** SolidJS Suspense provides automatic loading states for async resources

**Error Handling:**
- Use `ErrorBoundary` component
- Toast notifications for user feedback
- createAsync handles errors automatically

**[📖 Complete Guide: resources/loading-and-error-states.md](resources/loading-and-error-states.md)**

---

### ⚡ Performance

**Optimization Patterns:**
- `createMemo`: Cache expensive computations (filter, sort, map)
- Avoid unnecessary `createEffect` - use memos instead
- `<For>` component for efficient list rendering
- Batched updates happen automatically
- Cleanup in effects: `onCleanup(() => {...})`

**SolidJS Performance Tips:**
- Fine-grained reactivity means less re-rendering
- Components only run once - signals update
- Use `<Index>` for by-reference keying
- Destructure props cautiously (breaks reactivity)

**[📖 Complete Guide: resources/performance.md](resources/performance.md)**

---

### 📘 TypeScript Standards

**Strict Standards:**
- Strict mode enabled, no `any` type
- Explicit return types on functions
- Type imports: `import type { User } from '~/shared/types'`
- Component prop interfaces with JSDoc

**SolidJS-Specific Types:**
```typescript
import type { Component, JSX } from 'solid-js';
import type { Accessor, Setter } from 'solid-js';

interface MyComponentProps {
    title: string;
    count?: Accessor<number>;
    onAction?: () => void;
}

const MyComponent: Component<MyComponentProps> = (props) => {
    return <div>{props.title}</div>;
};
```

**[📖 Complete Guide: resources/typescript-standards.md](resources/typescript-standards.md)**

---

### 🔧 Linting Standards

**Linting Requirements:**
- Run `npm run lint` before committing
- Use `npm run lint:fix` to auto-fix issues
- Enhanced linting: `npm run lint:enhanced`
- TypeScript checking: `npm run typecheck`

**Key Linting Rules:**
- No `console.log` in production code
- Proper promise handling (no floating promises)
- No magic numbers (use named constants)
- Line length limits (150 chars)
- Tailwind pattern enforcement

**ESLint Configuration:**
- Security-focused rules enabled
- Accessibility (a11y) rules enabled
- Import organization rules
- SolidJS-specific linting

**[📖 Complete Guide: resources/linting-guide.md](resources/linting-guide.md)**

---

### 🔧 Common Patterns

**Covered Topics:**
- Form handling with controlled inputs
- Zustand store integration
- Custom hooks patterns
- Server actions and mutations
- Route guards and authentication
- Pagination and infinite scroll

**[📖 Complete Guide: resources/common-patterns.md](resources/common-patterns.md)**

---

### 📚 Complete Examples

**Full working examples:**
- Modern SolidJS component with all patterns
- Complete feature structure
- Server data fetching
- Route with Suspense
- Form with validation
- Zustand state integration

**[📖 Complete Guide: resources/complete-examples.md](resources/complete-examples.md)**

---

## Navigation Guide

| Need to... | Read this resource |
|------------|-------------------|
| Create a component | [component-patterns.md](resources/component-patterns.md) |
| Fetch data or manage state | [data-and-state.md](resources/data-and-state.md) |
| Organize files/folders | [file-organization.md](resources/file-organization.md) |
| Style components | [styling-guide.md](resources/styling-guide.md) |
| Set up routing | [routing-guide.md](resources/routing-guide.md) |
| Handle loading/errors | [loading-and-error-states.md](resources/loading-and-error-states.md) |
| Optimize performance | [performance.md](resources/performance.md) |
| TypeScript types | [typescript-standards.md](resources/typescript-standards.md) |
| Linting and code quality | [linting-guide.md](resources/linting-guide.md) |
| Forms/Auth/Patterns | [common-patterns.md](resources/common-patterns.md) |
| See full examples | [complete-examples.md](resources/complete-examples.md) |

---

## Core Principles

1. **Fine-Grained Reactivity**: Use signals, memos, and effects properly
2. **Suspense Boundaries**: Wrap async data in Suspense
3. **Features are Organized**: components/, hooks/, services/, types/ subdirs
4. **TailwindCSS**: Utility-first styling with custom patterns
5. **Zustand + Immer**: Global state management
6. **Strict TypeScript**: No `any`, explicit types
7. **Linting Standards**: Run linter before committing
8. **File-Based Routing**: SolidStart conventions

---

## Quick Reference: File Structure

```
src/
  features/
    my-feature/
      components/
        MyFeature.tsx         # Main component
        SubComponent.tsx      # Related components
      hooks/
        useMyFeature.ts       # Custom hooks
      services/
        myFeatureService.ts   # Business logic
      types/
        index.ts              # TypeScript types
      index.ts                # Public exports

  shared/
    components/
      Button.tsx              # Reusable button
      Icon.tsx                # Icon component
    stores/
      contentStore.ts         # Zustand store
    hooks/
      useApiCall.ts           # Reusable hooks
    utils/
      dateUtils.ts            # Utility functions

  routes/
    my-route.tsx              # Route component
    my-route/
      [id].tsx                # Dynamic route
```

---

## Modern SolidJS Component Template (Quick Copy)

```typescript
import { Component, createSignal, createMemo, Show, Suspense } from 'solid-js';
import type { JSX } from 'solid-js';

interface MyComponentProps {
    id: number;
    onAction?: () => void;
}

const MyComponent: Component<MyComponentProps> = (props) => {
    const [count, setCount] = createSignal(0);

    const doubled = createMemo(() => count() * 2);

    const handleClick = () => {
        setCount(c => c + 1);
        props.onAction?.();
    };

    return (
        <div class="p-4">
            <div class="rounded-lg bg-white p-6 shadow-md dark:bg-gray-800">
                <p>Count: {count()}</p>
                <p>Doubled: {doubled()}</p>
                <button
                    class="btn-primary mt-4"
                    onClick={handleClick}
                >
                    Increment
                </button>
            </div>
        </div>
    );
};

export default MyComponent;
```

For complete examples, see [resources/complete-examples.md](resources/complete-examples.md)

---

## Related Skills

- **solidstart-api-guidelines**: Backend API patterns that frontend consumes
- **error-tracking**: Error tracking patterns (if using Sentry)

---

**Skill Status**: Modular structure with progressive loading for optimal context management
