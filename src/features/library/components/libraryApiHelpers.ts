import type { FilterOptions } from './useLibraryFilters';

export interface TransformedLibraryItem {
  id: string;
  title: string;
  author?: { name: string };
  authors?: string[];
  type: string;
  description?: string;
  url?: string;
  coverImage?: string;
  domain?: { id: string; name: string };
  domainId?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedDate?: string;
  firstCatalogUser?: { id: string; name: string; handle: string };
  inLibrary: boolean;
  libraryStatus?: string;
  addedToLibraryAt?: string;
  contentId?: string;
  userId?: string;
  status?: string;
  addedAt?: string;
}

interface LibraryApiItem {
  content: {
    id: string;
    title: string;
    author?: { name: string };
    type: string;
    description?: string;
    url?: string;
    coverImage?: string;
    domain?: { id: string; name: string };
    createdAt?: string;
    updatedAt?: string;
    publishedDate?: string;
    firstCatalogUser?: { id: string; name: string; handle: string };
  };
  status: string;
  addedAt: string;
}

/**
 * Transform API response item to internal library item format
 */
function transformLibraryItem(item: LibraryApiItem): TransformedLibraryItem {
  return {
    id: item.content.id,
    contentId: item.content.id,
    title: item.content.title,
    author: item.content.author,
    authors: item.content.author ? [item.content.author.name] : [],
    type: item.content.type,
    description: item.content.description,
    url: item.content.url,
    coverImage: item.content.coverImage,
    domain: item.content.domain,
    domainId: item.content.domain?.name ?? item.content.domain?.id,
    createdAt: item.content.createdAt,
    updatedAt: item.content.updatedAt,
    publishedDate: item.content.publishedDate,
    firstCatalogUser: item.content.firstCatalogUser,
    inLibrary: true,
    libraryStatus: item.status,
    addedToLibraryAt: item.addedAt,
    status: item.status,
    addedAt: item.addedAt
  };
}

/**
 * Build query parameters for library API
 */
function buildLibraryQueryParams(
  filters: FilterOptions,
  page: number,
  limit = 50
): URLSearchParams {
  const queryParams = new URLSearchParams();

  if (filters.status) {
    queryParams.set('status', filters.status);
  }
  if (filters.type) {
    queryParams.set('type', filters.type);
  }
  if (filters.author) {
    queryParams.set('author', filters.author);
  }
  if (filters.search) {
    queryParams.set('search', filters.search);
  }
  if (filters.publishedYear) {
    queryParams.set('publishedYear', filters.publishedYear);
  }
  if (filters.sortBy) {
    queryParams.set('sortBy', filters.sortBy);
  }
  if (filters.sortOrder) {
    queryParams.set('sortOrder', filters.sortOrder);
  }

  queryParams.set('page', page.toString());
  queryParams.set('limit', limit.toString());

  return queryParams;
}

/**
 * Fetch library items from API with filters
 */
export async function fetchLibraryItems(
  filters: FilterOptions,
  page: number
): Promise<{ items: TransformedLibraryItem[]; total: number }> {
  const queryParams = buildLibraryQueryParams(filters, page);

  const response = await fetch(`/api/library?${queryParams.toString()}`, {
    method: 'GET',
    credentials: 'same-origin'
  });

  const data = await response.json();

  if (data?.items && Array.isArray(data.items)) {
    const transformedItems = data.items.map(transformLibraryItem);
    return {
      items: transformedItems,
      total: data.pagination?.total ?? transformedItems.length
    };
  }

  return {
    items: [],
    total: data?.pagination?.total ?? 0
  };
}
