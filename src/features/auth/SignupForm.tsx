import { useNavigate } from '@solidjs/router';
import { createEffect } from 'solid-js';

import { register, currentUser } from '../../shared/auth';
import type { AuthField } from '../../shared/components/AuthForm';
import AuthForm from '../../shared/components/AuthForm';
import { MIN_PASSWORD_LENGTH, MIN_USERNAME_LENGTH } from '../../shared/constants/validation';
import { useSignupForm } from '../../shared/hooks';


interface SignupFormProps {}

// Helper function to validate email
function validateEmail(email: string, setError: (error: string) => void): boolean {
  if (!email) {
    setError('Email is required');
    return false;
  }
  if (!email.includes('@')) {
    setError('Please enter a valid email');
    return false;
  }
  return true;
}

// Helper function to validate password
function validatePassword(
  password: string,
  confirmPassword: string,
  setError: (error: string) => void
): boolean {
  if (!password) {
    setError('Password is required');
    return false;
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    return false;
  }
  if (!confirmPassword) {
    setError('Please confirm your password');
    return false;
  }
  // Use constant-time comparison for passwords
  if (password.length !== confirmPassword.length) {
    setError('Passwords do not match');
    return false;
  }
  // Compare passwords character by character without array indexing
  let passwordsMatch = true;
  for (let i = 0; i < password.length; i += 1) {
    if (password.charAt(i) !== confirmPassword.charAt(i)) {
      passwordsMatch = false;
      break;
    }
  }
  if (!passwordsMatch) {
    setError('Passwords do not match');
    return false;
  }
  return true;
}

// Helper function to validate username
function validateHandle(handle: string, setError: (error: string) => void): boolean {
  if (!handle) {
    setError('Username is required');
    return false;
  }
  if (handle.length < MIN_USERNAME_LENGTH) {
    setError(`Username must be at least ${MIN_USERNAME_LENGTH} characters`);
    return false;
  }
  if (!/^[\w-]+$/.test(handle)) {
    setError('Username can only contain letters, numbers, hyphens, and underscores');
    return false;
  }
  return true;
}

// Helper function to validate signup form
function validateSignupForm(
  data: {
    email: string;
    password: string;
    confirmPassword: string;
    name: string;
    handle: string;
  },
  setError: (error: string) => void
): boolean {
  if (!data.name) {
    setError('Display name is required');
    return false;
  }
  if (!validateEmail(data.email, setError)) {return false;}
  if (!validatePassword(data.password, data.confirmPassword, setError)) {
    return false;
  }
  if (!validateHandle(data.handle, setError)) {return false;}
  return true;
}

// Helper function to create signup form fields
function createSignupFields(
  formData: () => {
    email: string;
    password: string;
    confirmPassword: string;
    name: string;
    handle: string;
  },
  updateField: (field: 'name' | 'email' | 'password' | 'handle' | 'confirmPassword' | 'isPublisher', value: string | boolean) => void
): AuthField[] {
  return [
    {
      id: 'name',
      label: 'Display name',
      type: 'text',
      autoComplete: 'name',
      placeholder: 'e.g., John Doe',
      value: formData().name,
      onInput: (value) => updateField('name', value),
      required: true,
    },
    {
      id: 'handle',
      label: 'Username',
      type: 'text',
      autoComplete: 'username',
      placeholder: 'e.g., john_doe_123',
      value: formData().handle,
      onInput: (value) => updateField('handle', value),
      required: true,
    },
    {
      id: 'email',
      label: 'Email address',
      type: 'email',
      autoComplete: 'email',
      placeholder: 'Enter your email address',
      value: formData().email,
      onInput: (value) => updateField('email', value),
      required: true,
    },
    {
      id: 'password',
      label: 'Password',
      type: 'password',
      autoComplete: 'new-password',
      placeholder: 'Enter a secure password',
      value: formData().password,
      onInput: (value) => updateField('password', value),
      required: true,
    },
    {
      id: 'confirmPassword',
      label: 'Confirm password',
      type: 'password',
      autoComplete: 'new-password',
      placeholder: 'Confirm your password',
      value: formData().confirmPassword,
      onInput: (value) => updateField('confirmPassword', value),
      required: true,
    },
  ];
}

export default function SignupForm(_props: SignupFormProps) {
  const navigate = useNavigate();
  const user = currentUser;

  const { formData, loading, error, updateField, setError } = useSignupForm();

  // Navigate on successful signup - check if user is logged in
  createEffect(() => {
    if (user()) {
      navigate('/');
    }
  });

  const handleSubmit = async(e?: Event) => {
    if (e) {
      e.preventDefault();
    }

    const data = formData();

    if (!validateSignupForm(data, setError)) {
      return;
    }

    const result = await register(data.email, data.password, data.name, data.handle);
    if (!result.success) {
      setError(result.error instanceof Error ? result.error.message : String(result.error));
      return;
    }
    // Small delay to ensure auth state is synchronized before navigation
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 100);
  };

  const fields = createSignupFields(formData, updateField);

  // No extra content for signup form
  const extraContent = null;

  return (
    <AuthForm
      title="Create your account"
      switchText="Already have an account?"
      switchLink="/login"
      switchButtonLabel="Sign in"
      error={error()}
      fields={fields}
      onSubmit={(e) => {
        handleSubmit(e).catch(() => {
          // Error handled by component state
        });
      }}
      submitLabel="Create account"
      loading={loading()}
      extraContent={extraContent}
    />
  );
}
