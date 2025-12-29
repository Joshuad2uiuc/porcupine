import { createSignal } from 'solid-js';

import { apiClient } from '../../../api/client';
import type { MetadataExtractionResult } from '../../../shared/types/content';
import { handleApiCall, ErrorLogger } from '../../../shared/utils/errorHandling';

// Type alias for backward compatibility
type ExtractedMetadata = MetadataExtractionResult & {
  description?: string;
  url?: string;
  author?: string;
  domainName?: string;
  publisher?: string;
  pages?: number;
  isbn?: string;
  categories?: string[];
  language?: string;
  journal?: string;
  domain?: string;
  contentType?: string;
  isISBN?: boolean;
  isExisting?: boolean;
};

export function useMetadataExtraction() {
  const [isExtracting, setIsExtracting] = createSignal(false);
  const [extractedData, setExtractedData] = createSignal<ExtractedMetadata | null>(null);
  const [extractionError, setExtractionError] = createSignal<string | null>(null);

  const extractMetadata = async(url: string): Promise<ExtractedMetadata | null> => {
    if (!url.trim()) {
      setExtractedData(null);
      setExtractionError(null);
      return null;
    }

    setIsExtracting(true);
    setExtractionError(null);

    // First, check if content already exists in our database
    const existingContentResponse = await handleApiCall(
      () => apiClient.checkUrl(url),
      'useMetadataExtraction.checkExistingContent'
    );

    if (existingContentResponse.exists && existingContentResponse.content) {
      // Content exists, use existing metadata
      const existingContent = existingContentResponse.content;
      const publishedDateStr = existingContent.publishedDate instanceof Date ?
        existingContent.publishedDate.toISOString() :
        existingContent.publishedDate;

      const existingMetadata: ExtractedMetadata = {
        title: existingContent.title,
        description: existingContent.description ?? '',
        url: existingContent.url ?? '',
        coverImage: existingContent.coverImage ?? '',
        publishedDate: publishedDateStr,
        readingTime: existingContent.readingTime,
        author: existingContent.author.name,
        domainName: existingContent.domain ?? '',
        contentType: existingContent.type?.toLowerCase() ?? 'article',
        pages: existingContent.pages,
        isExisting: true // Flag to indicate this came from existing content
      };

      setExtractedData(existingMetadata);
      ErrorLogger.info(`Found existing content: ${existingContent.title}`, 'useMetadataExtraction');
      setIsExtracting(false);
      return existingMetadata;
    }

    // Content doesn't exist, extract metadata from external APIs
    const response = await apiClient.extractMetadata(url);

    if (response.success && response.data) {
      const metadata = { ...response.data, isExisting: false };
      setExtractedData(metadata);
      ErrorLogger.info(`Successfully extracted metadata for: ${response.data.title ?? url}`, 'useMetadataExtraction');
      setIsExtracting(false);
      return metadata;
    } else {
      const errorMsg = response.error ?? 'Failed to extract metadata';
      setExtractionError(errorMsg);
      ErrorLogger.error('Metadata extraction failed', 'useMetadataExtraction', new Error(errorMsg));
      setIsExtracting(false);
      return null;
    }
  };

  const clearExtractedData = () => {
    setExtractedData(null);
    setExtractionError(null);
  };

  const hasExtractedData = () => {
    const data = extractedData();
    return data && Object.keys(data).length > 0;
  };

  return {
    // State
    isExtracting,
    extractedData,
    extractionError,
    hasExtractedData,

    // Actions
    extractMetadata,
    clearExtractedData
  };
}
