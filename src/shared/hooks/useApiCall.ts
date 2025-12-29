// External libraries
import type { User } from '@prisma/client';
import { createSignal, onMount } from 'solid-js';

// Internal modules
import { handleApiCall } from '../utils/errorHandling';
import type { CreatePostInput } from '../validation/schemas/post.schemas';

// Type imports

export interface ApiCallState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

// Generic hook for API calls with loading states and error handling
export function useApiCall<T>(
  apiFunction: () => Promise<T>,
  context: string,
  options?: {
    immediate?: boolean;
    showErrorToast?: boolean;
    onSuccess?: (data: T) => void;
    onError?: (error: string) => void;
  }
) {
  const [loading, setLoading] = createSignal(false);
  const [data, setData] = createSignal<T | null>(null);
  const [error, setError] = createSignal<string | null>(null);

  const execute = async(): Promise<T | null> => {
    if (loading()) {
      return null;
    }

    setLoading(true);
    setError(null);

    const result = await handleApiCall(
      apiFunction,
      context,
      (errorInfo) => {
        setError(errorInfo.message);
        if (options?.showErrorToast) {
          // In a real app, you'd show a toast here
        }
        options?.onError?.(errorInfo.message);
      }
    );

    setData(() => result as T);
    options?.onSuccess?.(result);

    setLoading(false);
    return result;
  };

  // Auto-execute if immediate is true
  if (options?.immediate !== false) {
    onMount(() => {
      execute().catch(() => {
        // Error handled by hook state
      });
    });
  }

  return {
    data,
    loading,
    error,
    execute,
    refetch: execute,
    setData, // Expose setter for optimistic updates
    reset: () => {
      setData(null);
      setError(null);
      setLoading(false);
    }
  };
}

// Hook for user-related API calls
export function useUserApi() {
  const [currentUser, setCurrentUser] = createSignal<User | null>(null);
  const [loadingUser, setLoadingUser] = createSignal(false);

  const getCurrentUser = async() => {
    if (loadingUser()) {
      return currentUser();
    }

    setLoadingUser(true);
    const result = await handleApiCall(
      () =>
        import('../../api/client').then(m => m.apiClient.getCurrentUser()),
      'useUserApi.getCurrentUser'
    );

    setCurrentUser(result);
    setLoadingUser(false);
    return result;
  };

  return {
    currentUser,
    loadingUser,
    getCurrentUser
  };
}



// Hook for feed/posts API calls
export function useFeedApi() {
  const getFeed = (
    feedType: string = 'following',
    cursor?: string
  ) => useApiCall(
    () =>
      import('../../api/client').then(m =>
        m.apiClient.getFeed(feedType, cursor)
      ),
    'useFeedApi.getFeed',
    { immediate: true }
  );

  const createPost = async(postData: CreatePostInput) => {
    return handleApiCall(
      () =>
        import('../../api/client').then(m =>
          m.apiClient.createPost(postData)
        ),
      'useFeedApi.createPost'
    );
  };

  return {
    getFeed,
    createPost
  };
}

