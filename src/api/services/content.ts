// Content Service
import type { ContentItem, SearchResponse, Post, ApiSuccessResponse } from '../../shared/types';
import type { CreateContentInput, CreatePostInput } from '../../shared/validation/schemas';
import { BaseApiService } from '../base';

// Content-specific response types
export interface ContentExistsResponse {
  exists: boolean;
  content?: ContentItem;
}

/**
 * Response from ISBN check endpoint.
 * Used for idempotent imports - checks if ISBN exists and if user has it in library.
 */
export interface IsbnCheckResponse {
  exists: boolean;
  inUserLibrary: boolean;
  content?: ContentItem;
}

/**
 * Input for importing a single book by ISBN.
 */
export interface SingleBookImportInput {
  isbn: string;
  title?: string;
  authors?: string[];
  publisher?: string;
  description?: string;
  publishDate?: string;
  listName?: string;
}

/**
 * Response from single book import.
 */
export interface SingleBookImportResponse {
  success: boolean;
  content?: ContentItem;
  error?: string;
}

/**
 * Response from adding content to library with optional list.
 */
export interface AddToLibraryWithListResponse {
  success: boolean;
  libraryItem?: {
    id: string;
    contentId: string;
    addedAt: string;
  };
  error?: string;
}

export interface MetadataExtractResponse {
  success: boolean;
  data?: {
    title?: string;
    description?: string;
    url?: string;
    coverImage?: string;
    publishedDate?: string;
    readingTime?: number;
    author?: string;
    domainName?: string;
  };
  error?: string;
}

export interface ContentSuggestionsResponse {
  domains: string[];
  authors: string[];
}

export interface BookImportResponse extends ApiSuccessResponse {
  imported: number;
  failed: number;
  errors?: string[];
  source?: string;
  detectedBooks?: number;
}

export interface BookImportBatchResponse extends ApiSuccessResponse {
  batchId: string;
  jobId: string;
  totalBooks: number;
  message: string;
}

export interface BookImportStatusResponse {
  batchId: string;
  status: 'processing' | 'completed' | 'failed' | 'not-found';
  processed: number;
  total: number;
  imported: number;
  failed: number;
  currentBook?: string;
  errors?: string[];
  startedAt?: string;
  completedAt?: string;
  estimatedTimeRemaining?: number;
}

export interface FeedResponse {
  posts: Post[];
  cursor?: string;
}

export class ContentService extends BaseApiService {
  /**
   * Get content by ID
   */
  async get(contentId: string): Promise<ContentItem> {
    return this.request(`/content/${contentId}`);
  }

  /**
   * Create new content
   */
  async create(contentData: CreateContentInput): Promise<ContentItem> {
    return this.request('/content', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  }

  /**
   * Update existing content
   */
  async update(contentId: string, contentData: Partial<CreateContentInput>): Promise<ContentItem> {
    return this.request(`/content/${contentId}`, {
      method: 'PUT',
      body: JSON.stringify(contentData),
    });
  }

  /**
   * Delete content
   */
  async delete(contentId: string): Promise<void> {
    return this.request(`/content/${contentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Search content
   */
  async search(
    query: string,
    type?: string,
    limit: number = 20,
    offset: number = 0
  ): Promise<SearchResponse<ContentItem>> {
    const params = this.buildQueryString({ q: query, type, limit, offset });
    return this.request(`/content/search${params}`);
  }

  /**
   * Check if URL already exists in the system
   */
  async checkUrl(url: string): Promise<ContentExistsResponse> {
    return this.request(`/content/check-url?url=${encodeURIComponent(url)}`);
  }

  /**
   * Extract metadata from URL
   */
  async extractMetadata(url: string): Promise<MetadataExtractResponse> {
    return this.request('/extract-metadata', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  /**
   * Catalog content (create with metadata)
   */
  async catalog(contentData: CreateContentInput): Promise<ContentItem> {
    return this.request('/content/catalog', {
      method: 'POST',
      body: JSON.stringify(contentData),
    });
  }

  /**
   * Get suggestions for create forms (domains, authors, etc.)
   */
  async getSuggestions(): Promise<ContentSuggestionsResponse> {
    return this.request('/suggestions');
  }

  /**
   * Import books by ISBN
   */
  async importBooksByISBN(isbns: string[]): Promise<BookImportResponse> {
    return this.request('/content/import-books', {
      method: 'POST',
      body: JSON.stringify({
        isbns,
        importType: 'isbn-list'
      }),
    });
  }

  /**
   * Import books from CSV
   */
  async importBooksFromCSV(csvContent: string): Promise<BookImportResponse> {
    return this.request('/content/import-books', {
      method: 'POST',
      body: JSON.stringify({
        csvContent,
        importType: 'csv'
      }),
    });
  }

  /**
   * Queue book import by ISBN (async batch processing)
   */
  async queueBookImportByISBN(isbns: string[]): Promise<BookImportBatchResponse> {
    return this.request('/content/import-books-batch', {
      method: 'POST',
      body: JSON.stringify({
        isbns,
        importType: 'isbn-list'
      }),
    });
  }

  /**
   * Queue book import from CSV (async batch processing)
   */
  async queueBookImportFromCSV(csvContent: string): Promise<BookImportBatchResponse> {
    return this.request('/content/import-books-batch', {
      method: 'POST',
      body: JSON.stringify({
        csvContent,
        importType: 'csv'
      }),
    });
  }

  /**
   * Get book import batch status
   */
  async getBookImportStatus(batchId: string): Promise<BookImportStatusResponse> {
    return this.request(`/content/import-books-batch?batchId=${encodeURIComponent(batchId)}`);
  }

  // ===========================================================================
  // ISBN & IMPORT METHODS (for DRY imports)
  // ===========================================================================

  /**
   * Check if ISBN exists in the system and if user has it in their library.
   *
   * Use this for idempotent import operations to avoid duplicates.
   * Returns a result object with success flag for safe error handling.
   *
   * @param isbn - ISBN to check
   * @returns Result object with ISBN check data or error message
   */
  async checkIsbn(isbn: string): Promise<
    { success: true; data: IsbnCheckResponse } | { success: false; error: string }
  > {
    return this.request<IsbnCheckResponse>('/content/check-isbn', {
      method: 'POST',
      body: JSON.stringify({ isbn }),
    })
      .then((data) => ({ success: true as const, data }))
      .catch((error: Error) => ({ success: false as const, error: error.message }));
  }

  /**
   * Import a single book by ISBN.
   *
   * Fetches metadata from Google Books API and creates content record.
   * Returns a result object with success flag for safe error handling.
   *
   * @param bookData - Book data including ISBN and optional metadata
   * @returns Result object with import response or error message
   */
  async importBook(bookData: SingleBookImportInput): Promise<
    { success: true; data: SingleBookImportResponse } | { success: false; error: string }
  > {
    return this.request<SingleBookImportResponse>('/content/import-book', {
      method: 'POST',
      body: JSON.stringify(bookData),
    })
      .then((data) => ({ success: true as const, data }))
      .catch((error: Error) => ({ success: false as const, error: error.message }));
  }

  /**
   * Add existing content to user's library with optional list assignment.
   *
   * Use this when content already exists but needs to be added to user's library.
   * Returns a result object with success flag for safe error handling.
   *
   * @param contentId - ID of existing content
   * @param listName - Optional list to add the content to
   * @returns Result object with library item or error message
   */
  async addToLibraryWithList(
    contentId: string,
    listName?: string
  ): Promise<{ success: true; data: AddToLibraryWithListResponse } | { success: false; error: string }> {
    return this.request<AddToLibraryWithListResponse>('/content/add-to-library', {
      method: 'POST',
      body: JSON.stringify({ contentId, listName }),
    })
      .then((data) => ({ success: true as const, data }))
      .catch((error: Error) => ({ success: false as const, error: error.message }));
  }
}

/**
 * Post Service (content-related posts)
 */
export class PostService extends BaseApiService {
  /**
   * Get post by ID
   */
  async get(postId: string): Promise<Post> {
    return this.request(`/posts/${postId}`);
  }

  /**
   * Create a new post
   */
  async create(postData: CreatePostInput): Promise<Post> {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    });
  }

  /**
   * Delete a post
   */
  async delete(postId: string): Promise<ApiSuccessResponse> {
    return this.request(`/posts/${postId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Get feed posts
   */
  async getFeed(feedType: string = 'following', cursor?: string): Promise<FeedResponse> {
    const params = this.buildQueryString({ type: feedType, cursor });
    return this.request(`/feed${params}`);
  }
}

