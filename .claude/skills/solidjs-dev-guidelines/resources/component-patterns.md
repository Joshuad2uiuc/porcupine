# Component Patterns

## SolidJS Component Fundamentals

### Component Type Declaration

```typescript
import { Component } from 'solid-js';

interface ButtonProps {
    label: string;
    onClick?: () => void;
    variant?: 'primary' | 'secondary';
}

const Button: Component<ButtonProps> = (props) => {
    return (
        <button
            class={`btn-${props.variant || 'primary'}`}
            onClick={props.onClick}
        >
            {props.label}
        </button>
    );
};

export default Button;
```

---

## Reactivity Primitives

### createSignal - Local Component State

```typescript
import { createSignal } from 'solid-js';

const Counter: Component = () => {
    const [count, setCount] = createSignal(0);

    return (
        <div>
            <p>Count: {count()}</p>
            <button onClick={() => setCount(c => c + 1)}>
                Increment
            </button>
        </div>
    );
};
```

**Key Points:**
- Signals are getters: `count()` not `count`
- Setters accept value or updater function
- Automatically track dependencies

### createMemo - Derived Values

```typescript
import { createSignal, createMemo } from 'solid-js';

const Calculator: Component = () => {
    const [a, setA] = createSignal(0);
    const [b, setB] = createSignal(0);

    // Memoized computation - only recalculates when dependencies change
    const sum = createMemo(() => a() + b());

    return (
        <div>
            <p>Sum: {sum()}</p>
        </div>
    );
};
```

**When to use:**
- Expensive computations (filter, sort, map)
- Derived values based on signals
- Values used in multiple places

**When NOT to use:**
- Simple inline expressions
- Values only used once

### createEffect - Side Effects

```typescript
import { createSignal, createEffect, onCleanup } from 'solid-js';

const Timer: Component = () => {
    const [seconds, setSeconds] = createSignal(0);

    createEffect(() => {
        const interval = setInterval(() => {
            setSeconds(s => s + 1);
        }, 1000);

        // Cleanup on component unmount
        onCleanup(() => clearInterval(interval));
    });

    return <div>Elapsed: {seconds()}s</div>;
};
```

**When to use:**
- Side effects (timers, subscriptions, DOM manipulation)
- Logging/analytics
- Synchronizing with external systems

**When NOT to use:**
- Deriving values (use `createMemo` instead)
- Simple computations

---

## Control Flow Components

### Show - Conditional Rendering

```typescript
import { Show, createSignal } from 'solid-js';

const UserProfile: Component<{ userId: number }> = (props) => {
    const [user, setUser] = createSignal<User | null>(null);

    return (
        <Show
            when={user()}
            fallback={<p>Loading user...</p>}
        >
            {(u) => (
                <div>
                    <h1>{u().name}</h1>
                    <p>{u().email}</p>
                </div>
            )}
        </Show>
    );
};
```

**Key Features:**
- Callback pattern: `{(u) => ...}` provides non-null accessor
- Fallback for false/null/undefined cases
- Efficient - only renders when condition changes

### For - List Rendering

```typescript
import { For, createSignal } from 'solid-js';
import type { Content } from '~/shared/types';

const ContentList: Component<{ items: Content[] }> = (props) => {
    return (
        <div>
            <For each={props.items} fallback={<p>No items</p>}>
                {(item, index) => (
                    <div class="card-base">
                        <h3>{index() + 1}. {item.title}</h3>
                        <p>{item.description}</p>
                    </div>
                )}
            </For>
        </div>
    );
};
```

**Key Features:**
- Efficient by-reference keying
- `item` is an accessor: call it with `item()`
- `index` is also an accessor: `index()`
- Use `<Index>` instead if you need by-index keying

### Index - By-Index List Rendering

```typescript
import { Index } from 'solid-js';

const TodoList: Component<{ todos: string[] }> = (props) => {
    return (
        <Index each={props.todos}>
            {(todo, i) => (
                <div>
                    {i}. {todo()}
                </div>
            )}
        </Index>
    );
};
```

**When to use:**
- Items are primitives (strings, numbers)
- Index is more stable than item value
- Otherwise, prefer `<For>`

---

## Props Handling

### Props are Reactive

```typescript
// ❌ WRONG - Destructuring breaks reactivity
const MyComponent: Component<{ count: number }> = ({ count }) => {
    return <div>{count}</div>;  // Won't update!
};

// ✅ CORRECT - Access via props object
const MyComponent: Component<{ count: number }> = (props) => {
    return <div>{props.count}</div>;  // Reactive!
};

// ✅ ALSO CORRECT - Use splitProps for selected destructuring
import { splitProps } from 'solid-js';

const MyComponent: Component<{ count: number; label: string }> = (allProps) => {
    const [props, rest] = splitProps(allProps, ['count']);
    return (
        <div {...rest}>
            {props.count}  {/* Reactive */}
        </div>
    );
};
```

### Default Props

```typescript
import { mergeProps } from 'solid-js';

interface ButtonProps {
    label: string;
    variant?: 'primary' | 'secondary';
    disabled?: boolean;
}

const Button: Component<ButtonProps> = (p) => {
    const props = mergeProps({ variant: 'primary', disabled: false }, p);

    return (
        <button
            class={`btn-${props.variant}`}
            disabled={props.disabled}
        >
            {props.label}
        </button>
    );
};
```

---

## Component Structure Template

```typescript
import { Component, createSignal, createMemo, createEffect, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { useStore } from '~/shared/stores/contentStore';
import type { Content } from '~/shared/types';

// 1. Props Interface
interface ContentCardProps {
    contentId: number;
    showActions?: boolean;
    onDelete?: (id: number) => void;
}

// 2. Component Definition
const ContentCard: Component<ContentCardProps> = (props) => {
    // 3. Hooks & Store Access
    const content = useStore(state =>
        state.catalog.find(c => c.id === props.contentId)
    );

    // 4. Local State
    const [expanded, setExpanded] = createSignal(false);
    const [loading, setLoading] = createSignal(false);

    // 5. Memoized Values
    const formattedDate = createMemo(() => {
        const c = content();
        return c ? new Date(c.publishedDate).toLocaleDateString() : '';
    });

    // 6. Event Handlers
    const handleToggle = () => setExpanded(e => !e);

    const handleDelete = async () => {
        setLoading(true);
        try {
            await props.onDelete?.(props.contentId);
        } finally {
            setLoading(false);
        }
    };

    // 7. Effects
    createEffect(() => {
        console.log('Content changed:', content()?.title);
    });

    // 8. Render
    return (
        <Show when={content()} fallback={<div>Content not found</div>}>
            {(c) => (
                <div class="card-base">
                    <h3>{c().title}</h3>
                    <p class="text-sm text-gray-600">{formattedDate()}</p>

                    <Show when={expanded()}>
                        <p>{c().description}</p>
                    </Show>

                    <div class="mt-4 flex gap-2">
                        <button onClick={handleToggle} class="btn-secondary">
                            {expanded() ? 'Collapse' : 'Expand'}
                        </button>

                        <Show when={props.showActions}>
                            <button
                                onClick={handleDelete}
                                disabled={loading()}
                                class="btn-danger"
                            >
                                {loading() ? 'Deleting...' : 'Delete'}
                            </button>
                        </Show>
                    </div>
                </div>
            )}
        </Show>
    );
};

// 9. Default Export
export default ContentCard;
```

---

## Anti-Patterns to Avoid

### ❌ Don't Destructure Props

```typescript
// ❌ WRONG
const Bad: Component<{ count: number }> = ({ count }) => {
    return <div>{count}</div>;  // Not reactive!
};

// ✅ CORRECT
const Good: Component<{ count: number }> = (props) => {
    return <div>{props.count}</div>;
};
```

### ❌ Don't Call Signals Outside JSX

```typescript
// ❌ WRONG
const Bad: Component = () => {
    const [count, setCount] = createSignal(0);
    const doubled = count() * 2;  // Not reactive!
    return <div>{doubled}</div>;
};

// ✅ CORRECT
const Good: Component = () => {
    const [count, setCount] = createSignal(0);
    const doubled = createMemo(() => count() * 2);
    return <div>{doubled()}</div>;
};
```

### ❌ Don't Use Effects for Derived Values

```typescript
// ❌ WRONG
const Bad: Component = () => {
    const [count, setCount] = createSignal(0);
    const [doubled, setDoubled] = createSignal(0);

    createEffect(() => {
        setDoubled(count() * 2);  // Unnecessary!
    });

    return <div>{doubled()}</div>;
};

// ✅ CORRECT
const Good: Component = () => {
    const [count, setCount] = createSignal(0);
    const doubled = createMemo(() => count() * 2);
    return <div>{doubled()}</div>;
};
```

---

## Common Component Patterns in Porcupine Web

### Content Display Component

```typescript
import { Component, Show } from 'solid-js';
import { A } from '@solidjs/router';
import type { Content } from '~/shared/types';
import { Icon } from '~/shared/components/Icon';

interface ContentItemProps {
    content: Content;
    showMetadata?: boolean;
}

export const ContentItem: Component<ContentItemProps> = (props) => {
    return (
        <div class="card-base">
            <A href={`/contentpost/${props.content.id}`} class="hover:underline">
                <h3 class="text-lg font-semibold">{props.content.title}</h3>
            </A>

            <Show when={props.content.author}>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                    By {props.content.author}
                </p>
            </Show>

            <Show when={props.showMetadata}>
                <div class="mt-2 flex gap-4 text-xs text-gray-500">
                    <span>{props.content.contentType}</span>
                    <Show when={props.content.publishedDate}>
                        <span>{new Date(props.content.publishedDate!).toLocaleDateString()}</span>
                    </Show>
                </div>
            </Show>
        </div>
    );
};
```

### Form Input Component

```typescript
import { Component } from 'solid-js';
import type { JSX } from 'solid-js';

interface InputProps {
    label: string;
    value: string;
    onInput: JSX.EventHandler<HTMLInputElement, InputEvent>;
    type?: string;
    required?: boolean;
    placeholder?: string;
}

export const Input: Component<InputProps> = (props) => {
    return (
        <div class="mb-4">
            <label class="mb-2 block text-sm font-medium">
                {props.label}
                {props.required && <span class="text-red-500">*</span>}
            </label>
            <input
                type={props.type || 'text'}
                value={props.value}
                onInput={props.onInput}
                placeholder={props.placeholder}
                required={props.required}
                class="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
        </div>
    );
};
```

---

## Key Takeaways

1. **Signals are getters** - Always call them: `count()`
2. **Props are reactive** - Don't destructure
3. **Use memos** - For derived values, not effects
4. **Use Show/For** - For conditional/list rendering
5. **Cleanup** - Use `onCleanup` in effects
6. **Component runs once** - Signals update, not the whole component
7. **Fine-grained** - Only affected parts of the DOM re-render
