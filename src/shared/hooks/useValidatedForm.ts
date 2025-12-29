/**
 * Validated Form Hook
 *
 * React hook for form validation using Zod schemas.
 * Provides type-safe form handling with automatic validation.
 *
 * Usage:
 * ```tsx
 * import { loginSchema } from '~/shared/validation/schemas'
 *
 * function LoginForm() {
 *   const form = useValidatedForm(loginSchema, {
 *     onSubmit: async (data) => {
 *       // data is typed as LoginInput
 *       await apiClient.auth.login(data)
 *     }
 *   })
 *
 *   return (
 *     <form onSubmit={form.handleSubmit}>
 *       <input {...form.register('email')} />
 *       {form.errors.email && <span>{form.errors.email}</span>}
 *     </form>
 *   )
 * }
 * ```
 */

import { createSignal, createMemo } from 'solid-js';
import type { ZodSchema, ZodObject, ZodRawShape } from 'zod';

import { validateFormData, validateField as validateSingleField, type ValidationResult } from '../validation/client-helpers';

/**
 * Validates that a field name is safe for object property access
 */
function isValidFieldName(fieldName: string): boolean {
  return typeof fieldName === 'string' &&
    fieldName.length > 0 &&
    /^[A-Z_a-z]\w*$/.test(fieldName);
}

/**
 * Safely sets a property on an object with validation
 */
function safeSetProperty<T extends Record<string, unknown>>(
  obj: T,
  key: string,
  value: unknown
): T {
  if (isValidFieldName(key)) {
    return { ...obj, [key]: value };
  }
  return obj;
}

/**
 * Safely deletes a property from an object with validation
 */
function safeDeleteProperty<T extends Record<string, unknown>>(
  obj: T,
  key: string
): T {
  if (isValidFieldName(key) && key in obj) {
    // Create new object without the problematic key
    const { [key]: _, ...rest } = obj;
    return rest as T;
  }
  return obj;
}

/**
 * Helper function to safely extract field names from Zod schema
 * Works with ZodObject schemas and returns empty array for other types
 */
function getSchemaFields<T>(schema: ZodSchema<T>): string[] {
  // Check if schema is a ZodObject by checking for shape property
  if ('shape' in schema) {
    const zodObject = schema as unknown as ZodObject<ZodRawShape>;
    return Object.keys(zodObject.shape);
  }

  // For non-object schemas, return empty array
  // This prevents runtime errors when trying to access shape property
  return [];
}

export interface UseValidatedFormOptions<T> {
  defaultValues?: Partial<T>
  onSubmit?: (data: T) => void | Promise<void>
  validateOnChange?: boolean
  validateOnBlur?: boolean
}

export interface FormField {
  value: string
  error?: string
  touched: boolean
}

// Helper function to create field registration
function createFieldRegistration<T extends Record<string, unknown>>(
  formData: () => Partial<T>,
  setFieldValue: (fieldName: string, value: unknown) => void,
  setFieldTouched: (fieldName: string) => void
) {
  return (fieldName: keyof T) => {
    const fieldNameStr = String(fieldName);
    const formDataValue = formData();
    const currentValue = isValidFieldName(fieldNameStr) &&
      fieldNameStr in formDataValue ?
      formDataValue[fieldNameStr as keyof typeof formDataValue] :
      null;

    return {
      name: fieldNameStr,
      value: String(currentValue ?? ''),
      onInput: (e: Event) => {
        const target = e.target as HTMLInputElement;
        setFieldValue(fieldNameStr, target.value);
      },
      onBlur: () => {
        setFieldTouched(fieldNameStr);
      },
    };
  };
}

// Helper function to mark all fields as touched
function markAllFieldsTouched<T extends Record<string, unknown>>(
  schema: ZodSchema<T>,
  setTouched: (value: Record<string, boolean>) => void
) {
  const allFields = getSchemaFields(schema);
  const touchedObj: Record<string, boolean> = {};
  for (const field of allFields) {
    if (isValidFieldName(field)) {
      Object.assign(touchedObj, { [field]: true });
    }
  }
  setTouched(touchedObj);
}

/**
 * Hook for creating type-safe validated forms
 */
export function useValidatedForm<T extends Record<string, unknown>>(
  schema: ZodSchema<T>,
  options: UseValidatedFormOptions<T> = {}
) {
  const {
    defaultValues = {},
    onSubmit,
    validateOnChange = false,
    validateOnBlur = true,
  } = options;

  const [formData, setFormData] = createSignal<Partial<T>>(defaultValues);
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [touched, setTouched] = createSignal<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = createSignal(false);

  // Validate entire form
  const validate = (): ValidationResult<T> => {
    const result = validateFormData(formData(), schema);

    if (!result.success) {
      setErrors(result.formattedErrors);
    } else {
      setErrors({});
    }

    return result;
  };

  // Validate single field
  const validateField = (fieldName: string) => {
    const fieldValidation = validateSingleField(formData(), schema, fieldName);

    if (!fieldValidation.valid && fieldValidation.error) {
      setErrors(prev => safeSetProperty(prev, fieldName, fieldValidation.error ?? ''));
    } else {
      setErrors(prev => safeDeleteProperty(prev, fieldName));
    }
  };

  // Set field value
  const setFieldValue = (fieldName: string, value: unknown) => {
    setFormData(prev => safeSetProperty(prev, fieldName, value));

    if (validateOnChange) {
      validateField(fieldName);
    }
  };

  // Mark field as touched
  const setFieldTouched = (fieldName: string) => {
    setTouched(prev => safeSetProperty(prev, fieldName, true));

    if (validateOnBlur) {
      validateField(fieldName);
    }
  };

  // Handle form submission
  const handleSubmit = async(e: Event) => {
    e.preventDefault();

    markAllFieldsTouched(schema, setTouched);

    // Validate
    const result = validate();

    if (!result.success) {
      return;
    }

    // Submit
    if (onSubmit) {
      setIsSubmitting(true);
      await onSubmit(result.data);
      setIsSubmitting(false);
    }
  };

  // Register field (returns props to spread on input)
  const register = createFieldRegistration(formData, setFieldValue, setFieldTouched);

  // Check if form is valid
  const isValid = createMemo(() => {
    const result = schema.safeParse(formData());
    return result.success;
  });

  // Reset form
  const reset = () => {
    setFormData(defaultValues);
    setErrors({});
    setTouched({});
  };

  return {
    // Data
    formData,
    errors,
    touched,
    isSubmitting,
    isValid,

    // Actions
    setFieldValue,
    setFieldTouched,
    handleSubmit,
    validate,
    validateField,
    register,
    reset,

    // Setters
    setFormData,
    setErrors,
  };
}
