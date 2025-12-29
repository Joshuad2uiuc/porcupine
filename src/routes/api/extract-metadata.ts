import { json } from '@solidjs/router';
import metascraper from 'metascraper';
import metascraperAuthor from 'metascraper-author';
import metascraperDate from 'metascraper-date';
import metascraperDescription from 'metascraper-description';
import metascraperImage from 'metascraper-image';
import metascraperReadability from 'metascraper-readability';
import metascraperTitle from 'metascraper-title';
import metascraperUrl from 'metascraper-url';

import {
  extractISBN,
  isUrl,
  searchGoogleBooks,
  stripHtml,
  validateUrl,
  buildISBNResponse,
  buildURLResponse
} from '~/lib/helpers/metadataExtractionHelpers';
import { API_TIMEOUT_METADATA_EXTRACTION_MS, HTTP_STATUS_ACCEPTED, HTTP_STATUS_FORBIDDEN } from '~/shared/constants/api';
import type { RouteHandler } from '~/shared/types/api';
import type { Result } from '~/shared/types/utility';
import { isDomainAllowed, getDomainBlockMessage } from '~/shared/utils/domainFilter';
import { AVERAGE_WORDS_PER_MINUTE } from '~/shared/utils/metadataExtractor';

// Initialize metascraper with plugins
const scraper = metascraper([
  metascraperTitle(),
  metascraperDescription(),
  metascraperImage(),
  metascraperDate(),
  metascraperAuthor(),
  metascraperUrl(),
  metascraperReadability()
]);


// Fetch HTML content from URL
async function fetchHtmlContent(url: string): Promise<Result<string, Error>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_METADATA_EXTRACTION_MS);

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Porcupine-MetadataBot/1.0)'
    },
    signal: controller.signal
  }).catch((error) => {
    clearTimeout(timeoutId);
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Failed to fetch HTML content')
    };
  });

  clearTimeout(timeoutId);

  // Check if response is an error result from the catch
  if (typeof response !== 'object' || !('ok' in response)) {
    return response as Result<string, Error>;
  }

  // At this point, response is guaranteed to be a Response object
  const responseObj = response;

  // Check if the fetch was successful
  if (!responseObj.ok) {
    return {
      success: false,
      error: new Error(`Failed to fetch URL: ${responseObj.status} ${responseObj.statusText}`)
    };
  }

  const html = await responseObj.text().catch((error: unknown) => {
    return {
      success: false,
      error: error instanceof Error ? error : new Error('Failed to parse response text')
    };
  });

  // Check if text parsing resulted in an error
  if (html && typeof html === 'object' && 'success' in html && !html.success) {
    return html as Result<string, Error>;
  }

  return {
    success: true,
    data: html as string
  };
}

export const POST: RouteHandler = async({ request }) => {
  const { url } = await request.json();

  if (!url) {
    return json({ error: 'URL is required' }, { status: 400 });
  }

  // First, check if input is an ISBN (not a URL)
  const isbn = extractISBN(url);

  // If we found an ISBN and the input doesn't look like a URL, treat it as an ISBN
  const urlCheck = isUrl(url);

  if (isbn && !urlCheck) {
    // Input is an ISBN, use Google Books API
    const bookData = await searchGoogleBooks(isbn);

    if (!bookData) {
      return json({
        success: false,
        error: 'No book found for this ISBN'
      }, { status: 404 });
    }

    const extractedData = buildISBNResponse(bookData, isbn);

    return json({
      success: true,
      data: extractedData
    });
  }

  // Input is a URL, validate it
  const urlValidation = validateUrl(url);
  if (!urlValidation.success) {
    return json({ error: urlValidation.error.message }, { status: 400 });
  }
  const validUrl = urlValidation.data;

  // Check domain filtering
  const domainCheck = await isDomainAllowed(url);
  if (!domainCheck.allowed) {
    const isWarning = domainCheck.messageType === 'warning';
    const statusCode = isWarning ? HTTP_STATUS_ACCEPTED : HTTP_STATUS_FORBIDDEN;
    const errorCode = isWarning ? 'DOMAIN_PENDING_REVIEW' : 'DOMAIN_BLOCKED';

    return json({
      error: getDomainBlockMessage(domainCheck),
      code: errorCode,
      messageType: domainCheck.messageType,
      domain: domainCheck.domain,
      reason: domainCheck.reason,
      domainId: domainCheck.domainId
    }, { status: statusCode });
  }

  // Use metascraper to extract metadata from URL
  const htmlResult = await fetchHtmlContent(validUrl.toString());
  if (!htmlResult.success) {
    return json({ error: htmlResult.error.message }, { status: 500 });
  }
  const metadata = await scraper({ url: validUrl.toString(), html: htmlResult.data });

  // Calculate reading time from readability content only
  const content = stripHtml(metadata.readability ?? '');
  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
  const readingTimeMinutes = Math.max(1, Math.round(wordCount / AVERAGE_WORDS_PER_MINUTE));

  const extractedData = buildURLResponse(metadata, validUrl, readingTimeMinutes);

  return json({
    success: true,
    data: extractedData
  });
};
