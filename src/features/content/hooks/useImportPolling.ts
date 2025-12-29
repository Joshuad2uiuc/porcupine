import { createSignal } from 'solid-js';

import { POLL_INTERVAL_MS, POLL_START_DELAY_MS } from '../../../shared/constants/ui';

interface ProgressResult {
  batchId: string;
  processed: number;
  total: number;
  imported: number;
  failed: number;
  currentItem?: string;
  status: 'processing' | 'completed' | 'failed';
  errors?: string[];
  readingListsCreated?: string[];
}

export function useImportPolling() {
  const [progress, setProgress] = createSignal<ProgressResult | null>(null);
  const [isLoading, setIsLoading] = createSignal(false);
  const [message, setMessage] = createSignal<string>('');

  const pollProgress = async(batchId: string) => {
    const maxAttempts = 120;
    let attempts = 0;

    const poll = async() => {
      const response = await fetch(`/api/content/import-books?batchId=${batchId}`, {
        method: 'GET',
        credentials: 'same-origin'
      });

      if (!response.ok) {
        setMessage('Failed to get progress');
        setIsLoading(false);
        return;
      }

      const progressData: ProgressResult = await response.json();
      setProgress(progressData);

      if (progressData.status === 'completed' || progressData.status === 'failed') {
        setIsLoading(false);
        return;
      }

      attempts += 1;
      if (attempts < maxAttempts) {
        setTimeout(() => {
          poll().catch(() => {
            // Error already handled in poll function
          });
        }, POLL_INTERVAL_MS);
      } else {
        setMessage('Import is taking longer than expected. Check back later.');
        setIsLoading(false);
      }
    };

    setTimeout(() => {
      poll().catch(() => {
        // Error already handled in poll function
      });
    }, POLL_START_DELAY_MS);
  };

  return {
    progress,
    setProgress,
    isLoading,
    setIsLoading,
    message,
    setMessage,
    pollProgress
  };
}
