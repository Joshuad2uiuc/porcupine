import { createSignal, createEffect, onMount } from 'solid-js';

interface HydrationSafeInputProps {
  id: string;
  name?: string;
  type?: string;
  value: string;
  onInput: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  class?: string;
  disabled?: boolean;
}

/**
 * Hydration-safe input component that handles SSR/CSR differences
 * Prevents lost input during hydration by using uncontrolled -> controlled transition
 */
export default function HydrationSafeInput(props: HydrationSafeInputProps) {
  const [isHydrated, setIsHydrated] = createSignal(false);
  const [internalValue, setInternalValue] = createSignal('');
  let inputRef: HTMLInputElement | undefined;

  // Track hydration status
  onMount(() => {
    setIsHydrated(true);

    // Capture any value that was typed before hydration
    if (inputRef && inputRef.value !== props.value) {
      const domValue = inputRef.value;
      // Update both internal state and notify parent
      setInternalValue(domValue);
      props.onInput(domValue);
    }
  });

  // Sync with parent value changes
  createEffect(() => {
    setInternalValue(props.value);
  });

  const handleInput = (e: Event) => {
    const target = e.target as HTMLInputElement;
    const newValue = target.value;
    setInternalValue(newValue);
    props.onInput(newValue);
  };

  return (
    <input
      ref={inputRef}
      id={props.id}
      name={props.name ?? props.id}
      type={props.type ?? 'text'}
      placeholder={props.placeholder}
      autocomplete={props.autoComplete}
      required={props.required}
      disabled={props.disabled}
      class={props.class}
      onInput={handleInput}
      // Use onChange as fallback for browsers that don't fire onInput consistently
      onChange={handleInput}
      // Before hydration: uncontrolled input (let browser handle it)
      // After hydration: controlled input (React-style)
      value={isHydrated() ? internalValue() : props.value}
      aria-label={props.placeholder ?? `Input field ${props.id}`}
    />
  );
}
