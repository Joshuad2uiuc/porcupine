import type { ContentFormState } from '../../../shared/types/content';

// Form option constants
export const CONTENT_TYPES = [
  { id: 'article', label: 'Article' },
  { id: 'book', label: 'Book' },
  { id: 'paper', label: 'Academic Paper' },
  { id: 'blog', label: 'Blog Post' }
];

export const INTERACTION_TYPES = [
  { id: 'read', label: 'Read' },
  { id: 'want-to-read', label: 'Want to Read' }
];

export const BOOK_FORMATS = [
  { id: 'physical', label: 'Physical' },
  { id: 'ebook', label: 'E-book' },
  { id: 'audiobook', label: 'Audiobook' }
];

export const QUEUE_PRIORITIES = [
  { id: 'high', label: 'High Priority' },
  { id: 'medium', label: 'Medium Priority' },
  { id: 'low', label: 'Low Priority' }
];

export const QUEUE_POSITIONS = [
  { id: 'next', label: 'Next to Read' },
  { id: 'end', label: 'Add to End' },
  { id: 'specific', label: 'Specific Position' }
];

// Default form state - only includes fields that exist in our schema
export const DEFAULT_FORM_STATE: ContentFormState = {
  url: '',
  contentType: 'article',
  title: '',
  interactionType: 'read',

  // Content fields (matching schema)
  description: '',
  type: 'article',
  coverImage: '',
  readingTime: 0, // schema field
  pages: 0, // pageCount -> pages (schema field)
  domainId: '', // domain -> domainId (schema field)
  publishedDate: '',

  // Domain field (mapped to domainName in API)
  domain: '',

  // Form-specific fields (not in schema)
  authors: [],

  // Queue interaction specific fields
  queueId: '',
  priority: '',
  position: '',
  positionIndex: 0
};