import { Icon } from '../../shared/components';
import { utils, cards, shadows } from '../../shared/styles/tailwind-patterns';

import { ImportForm } from './components/ImportForm';
import { ImportInstructions } from './components/ImportInstructions';
import { ImportProgressBar } from './components/ImportProgressBar';
import { ImportResults } from './components/ImportResults';
import { ImportStatusMessage } from './components/ImportStatusMessage';
import { ImportWarningNotice } from './components/ImportWarningNotice';
import { useBookImport } from './hooks/useBookImport';
import { useImportPolling } from './hooks/useImportPolling';

export function ContentImport() {
  const {
    progress,
    setProgress,
    isLoading,
    setIsLoading,
    message,
    setMessage,
    pollProgress
  } = useImportPolling();

  const {
    fileInput,
    setFileInput,
    importResult,
    setImportResult,
    handleImport,
    downloadTemplate
  } = useBookImport();

  const onImportSubmit = (event: Event) => {
    event.preventDefault();

    setIsLoading(true);
    setMessage('');
    setImportResult(null);
    setProgress(null);

    handleImport(
      () => {
        setMessage('Analyzing file and queuing import...');
      },
      (result) => {
        setMessage(
          `Import queued! Processing ${result.totalItems} ${
            result.contentType === 'book' ? 'books' : 'articles'
          } from ${result.source}. ${
            result.contentType === 'article' ? 'Reading lists will be created from folders.' : ''
          }`
        );
        pollProgress(result.batchId).catch(() => {
          // Error already handled in pollProgress
        });
        setIsLoading(false);
      },
      (error) => {
        setMessage(error);
        setIsLoading(false);
      }
    ).catch(() => {
      // Error already handled via onError callback
    });
  };

  return (
    <div class="space-y-6">
      <div class={`${cards.background} rounded-lg ${shadows.sm} p-6`}>
        <div class="flex items-center gap-3 mb-4">
          <Icon name="book" size={24} class={utils.textPrimary} />
          <h2 class={`text-xl font-bold ${utils.textPrimary}`}>Import Content</h2>
        </div>

        <p class={`text-sm mb-4 ${utils.textSecondary}`}>
          Upload a CSV file to automatically add content to your library. Supports
          Libib exports, Goodreads exports, Instapaper exports, or simple ISBN lists.
        </p>

        <ImportProgressBar progress={progress()} />

        <ImportForm
          isLoading={isLoading()}
          fileInput={fileInput()}
          setFileInput={setFileInput}
          onSubmit={onImportSubmit}
          onDownloadTemplate={downloadTemplate}
        />
      </div>

      <ImportWarningNotice
        isLoading={isLoading()}
        hasProgress={!!progress()}
        hasImportResult={!!importResult()}
      />

      <ImportStatusMessage message={message()} />

      <ImportResults importResult={importResult()} progress={progress()} />
      <ImportInstructions />
    </div>
  );
}
