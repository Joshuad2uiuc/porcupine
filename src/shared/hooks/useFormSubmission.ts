import { createSignal } from 'solid-js';

import { MIN_PASSWORD_LENGTH, MIN_USERNAME_LENGTH } from '../constants/validation';

export interface FormSubmissionOptions<T, R = unknown> {
  onSuccess?: (result: R) => void;
  onError?: (error: string) => void;
  resetOnSuccess?: boolean;
  validateForm?: (formData: T) => string | null;
}

export function useFormSubmission<T extends Record<string, unknown>, R = unknown>(
  submitFunction: (formData: T) => Promise<R>,
  initialFormData: T,
  options: FormSubmissionOptions<T, R> = {}
) {
  const [formData, setFormData] = createSignal<T>(initialFormData);
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string>('');
  const [success, setSuccess] = createSignal(false);

  const updateField = (field: keyof T, value: T[keyof T]) => {
    setFormData(prev => ({ ...prev, [field]: value } as T));
    // Clear error when user starts typing
    if (error()) {setError('');}
    if (success()) {setSuccess(false);}
  };

  const resetForm = () => {
    setFormData(() => initialFormData);
    setError('');
    setSuccess(false);
    setLoading(false);
  };

  const handleSubmit = async(e?: Event) => {
    if (e) {
      e.preventDefault();
    }

    // Validate form if validation function provided
    if (options.validateForm) {
      const validationError = options.validateForm(formData());
      if (validationError) {
        setError(validationError);
        return false;
      }
    }

    setError('');
    setLoading(true);
    setSuccess(false);

    // Handle async submission with proper error handling
    return submitFunction(formData()).then(
      (data) => {
        setSuccess(true);
        options.onSuccess?.(data);

        if (options.resetOnSuccess !== false) {
          setFormData(() => initialFormData);
        }

        setLoading(false);
        return true;
      },
      (error_: unknown) => {
        // Handle API errors
        const errorMessage = error_ instanceof Error ? error_.message : 'An unexpected error occurred';
        setError(errorMessage);
        setLoading(false);
        options.onError?.(errorMessage);
        return false;
      }
    );
  };

  return {
    formData,
    loading,
    error,
    success,
    updateField,
    resetForm,
    handleSubmit,
    setError
  };
}

// Specialized hook for login forms
export function useLoginForm() {
  return useFormSubmission(
    async(data: { email: string; password: string }) => {
      const { apiClient } = await import('../../api/client');
      return apiClient.login(data.email, data.password);
    },
    { email: '', password: '' },
    {
      resetOnSuccess: false, // Don't reset login form on success to avoid confusion
      validateForm: (data) => {
        if (!data.email) {return 'Email is required';}
        if (!data.password) {return 'Password is required';}
        if (!data.email.includes('@')) {return 'Please enter a valid email';}
        return null;
      }
    }
  );
}

// Specialized hook for signup forms
export function useSignupForm() {
  return useFormSubmission(
    async(data: {
      email: string;
      password: string;
      confirmPassword: string;
      name: string;
      handle: string;
      isPublisher?: boolean;
    }) => {
      const { apiClient } = await import('../../api/client');
      return apiClient.register(
        data.email,
        data.password,
        data.name,
        data.handle
      );
    },
    { email: '', password: '', confirmPassword: '', name: '', handle: '', isPublisher: false },
    {
      validateForm: (data) => {
        if (!data.email) {return 'Email is required';}
        if (!data.password) {return 'Password is required';}
        if (!data.confirmPassword) {return 'Please confirm your password';}
        if (!data.name) {return 'Display name is required';}
        if (!data.handle) {return 'Username is required';}
        if (!data.email.includes('@')) {return 'Please enter a valid email';}
        if (data.password.length < MIN_PASSWORD_LENGTH) {return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;}
        if (data.password !== data.confirmPassword) {return 'Passwords do not match';}
        if (data.handle.length < MIN_USERNAME_LENGTH) {return `Username must be at least ${MIN_USERNAME_LENGTH} characters`;}
        if (!/^[\w-]+$/.test(data.handle)) {
          return 'Username can only contain letters, numbers, hyphens, ' +
            'and underscores';
        }
        return null;
      }
    }
  );
}
