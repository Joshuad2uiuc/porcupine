import { createSignal } from 'solid-js';

interface ImportResult {
  success: boolean;
  batchId: string;
  jobId: string;
  source: string;
  contentType: 'book' | 'article';
  totalItems: number;
  message: string;
}

export function useBookImport() {
  const [fileInput, setFileInput] = createSignal<HTMLInputElement | null>(null);
  const [importResult, setImportResult] = createSignal<ImportResult | null>(null);

  const handleImport = async(
    onStart: () => void,
    onSuccess: (result: ImportResult) => void,
    onError: (error: string) => void
  ) => {
    const input = fileInput();
    const file = input?.files?.[0];

    if (!file) {
      onError('Please select a CSV file to import');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      onError('Please select a CSV file');
      return;
    }

    onStart();

    const fileContent = await file.text();

    const response = await fetch('/api/content/import-books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        csvContent: fileContent,
        importType: 'csv'
      })
    });

    if (!response.ok) {
      const error = await response.json();
      onError(error.error ?? 'Import failed');
      return;
    }

    const result: ImportResult = await response.json();
    setImportResult(result);
    onSuccess(result);

    input.value = '';
  };

  const downloadTemplate = () => {
    const csvContent = `ISBN
9781234567890
978-0-123-45678-9
0123456789

# Or use supported formats:
# Libib: item_type,title,creators,ean_isbn13,upc_isbn10,publisher,publish_date,description
# Instapaper: URL,Title,Selection,Folder,Timestamp,Tags
# Goodreads: standard export format`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import-template.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return {
    fileInput,
    setFileInput,
    importResult,
    setImportResult,
    handleImport,
    downloadTemplate
  };
}
