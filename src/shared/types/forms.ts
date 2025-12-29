// Form-related types to replace 'any' usage

export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData {
  email: string;
  password: string;
  confirmPassword: string;
  username: string;
}

export interface AutocompleteInputProps {
  suggestions: AutocompleteSuggestion[];
  value: string;
  onSelect: (suggestion: AutocompleteSuggestion) => void;
  onInputChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  loading?: boolean;
  maxResults?: number;
}

export interface AutocompleteSuggestion {
  id: string;
  label: string;
  value: string;
  category?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AutocompleteTagInputProps {
  suggestions: string[];
  selectedTags?: string[];
  onTagsChange?: (tags: string[]) => void;
  placeholder?: string;
  loading?: boolean;
  maxTags?: number;
}

export interface FormFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  helpText?: string;
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormMetadataExtractionResult {
  title?: string;
  description?: string;
  imageUrl?: string;
  author?: string;
  publishedDate?: string;
  contentType?: 'article' | 'book' | 'paper' | 'blog' | 'essay';
  readingTime?: number;
  domain?: string;
}

export interface DomainFilterFormData {
  allowedDomains: string[];
  blockedDomains: string[];
  domainTypes: Array<{
    domain: string;
    type: 'GENERAL' | 'BOOK_SELLER' | 'BOOK_PLATFORM' | 'PUBLISHER' | 'LIBRARY' | 'ACADEMIC';
  }>;
}